"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Megaphone,
  Settings,
  Plus,
  AlertTriangle,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { ORDER_STATUSES } from "@/config/brand";
import { formatDate, formatEGP } from "@/lib/format";
import type {
  AuditLogRecord,
  BannerRecord,
  CategoryRecord,
  CouponRecord,
  NewsletterSubscriberRecord,
  OrderStatus,
  OrderWithDetails,
  ProductWithDetails,
  ReviewRecord,
  SafeUser,
  ShippingZoneRecord,
} from "@/lib/types";

interface OverviewData {
  totalSales: number;
  orderCount: number;
  aov: number;
  conversionRate: number;
  customerCount: number;
  newsletterCount: number;
  lowStock: Array<{
    variantId: string;
    productName: string;
    sku: string;
    size: string;
    color: string;
    stock: number;
  }>;
  topProducts: Array<{ name: string; qty: number; revenue: number }>;
  recentOrders: OrderWithDetails[];
}

export default function AdminDashboardPage() {
  const { user, locale, toast } = useApp();
  const [tab, setTab] = useState<
    "overview" | "products" | "orders" | "marketing" | "management"
  >("overview");

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [banners, setBanners] = useState<BannerRecord[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberRecord[]>([]);
  const [customers, setCustomers] = useState<SafeUser[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [zones, setZones] = useState<ShippingZoneRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  // New Product form
  const [npNameEn, setNpNameEn] = useState("");
  const [npNameAr, setNpNameAr] = useState("");
  const [npCat, setNpCat] = useState("cat-hoodies");
  const [npPriceEgp, setNpPriceEgp] = useState("2400");
  const [npStock, setNpStock] = useState("10");
  const [npImg, setNpImg] = useState(
    "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85"
  );

  // New Coupon form
  const [cCode, setCCode] = useState("");
  const [cValue, setCValue] = useState("15");
  const [cType, setCType] = useState<"percent" | "fixed">("percent");

  // New Banner form
  const [bEn, setBEn] = useState("");
  const [bAr, setBAr] = useState("");

  // CSV Import state
  const [csvText, setCsvText] = useState("");
  const [importingCsv, setImportingCsv] = useState(false);

  // Editable shipping zones draft
  const [zoneEdits, setZoneEdits] = useState<
    Record<string, { feeEgp: string; days: string }>
  >({});

  // Editable product prices draft (admin-only)
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});

  // Editable variant stock quantities draft (admin-only)
  const [expandedStockId, setExpandedStockId] = useState<string | null>(null);
  const [stockEdits, setStockEdits] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    try {
      const [ov, pr, ord, mgmt, meta] = await Promise.all([
        fetch("/api/admin/overview").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/products").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/orders").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/admin/management").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/meta").then((r) => (r.ok ? r.json() : null)),
      ]);
      if (ov) setOverview(ov);
      if (pr) setProducts(pr.items ?? []);
      if (ord) setOrders(ord.orders ?? []);
      if (mgmt) {
        setCoupons(mgmt.coupons ?? []);
        setBanners(mgmt.banners ?? []);
        setSubscribers(mgmt.newsletterSubscribers ?? []);
        setCustomers(mgmt.customers ?? []);
        setReviews(mgmt.reviews ?? []);
        setZones(mgmt.shippingZones ?? []);
        setAuditLogs(mgmt.auditLogs ?? []);
      }
      if (meta) setCategories(meta.categories ?? []);
    } catch {}
  }, []);

  useEffect(() => {
    if (user && (user.role === "admin" || user.role === "staff")) {
      loadAll();
    }
  }, [user, loadAll]);

  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center space-y-5">
        <h1 className="font-editorial text-5xl">ADMIN ACCESS REQUIRED</h1>
        <p className="text-sm text-stone-500">
          Sign in with an administrator or staff account (2FA enabled) to manage
          the KAIRO store.
        </p>
        <Link
          href="/account"
          className="inline-block bg-accent text-white px-8 py-3.5 text-xs font-bold uppercase tracking-[0.2em]"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nameEn: npNameEn,
        nameAr: npNameAr || npNameEn,
        categoryId: npCat,
        descriptionEn: "Heavyweight Egyptian streetwear piece engineered in Cairo.",
        descriptionAr: "قطعة ستريت وير مصرية ثقيلة مصممة في القاهرة.",
        basePrice: Math.round(Number(npPriceEgp) * 100),
        imageUrl: npImg,
        sizes: ["S", "M", "L", "XL"],
        color: "Off-Black",
        stock: Number(npStock),
        dropTag: "DROP 04",
      }),
    });
    if (res.ok) {
      setNpNameEn("");
      setNpNameAr("");
      toast("Product created!");
      loadAll();
    } else {
      const d = await res.json();
      toast(d.error ?? "Failed to create product", "error");
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      toast(`Order updated to ${status}`);
      loadAll();
    }
  };

  const handleUpdateTracking = async (orderId: string, trackingNumber: string) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, trackingNumber }),
    });
    if (res.ok) {
      toast("Tracking number saved.");
      loadAll();
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/management", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "createCoupon",
        code: cCode,
        type: cType,
        value: cType === "percent" ? Number(cValue) : Number(cValue) * 100,
        minOrder: 100000,
      }),
    });
    if (res.ok) {
      setCCode("");
      toast("Coupon created.");
      loadAll();
    }
  };

  const handleToggleCoupon = async (couponId: string) => {
    await fetch("/api/admin/management", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggleCoupon", couponId }),
    });
    loadAll();
  };

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/management", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "addBanner", textEn: bEn, textAr: bAr || bEn }),
    });
    if (res.ok) {
      setBEn("");
      setBAr("");
      toast("Banner added.");
      loadAll();
    }
  };

  const handleModerateReview = async (reviewId: string, approved: boolean) => {
    await fetch("/api/admin/management", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "moderateReview", reviewId, approved }),
    });
    toast(approved ? "Review approved." : "Review hidden.");
    loadAll();
  };

  const handleArchiveProduct = async (productId: string, current: string) => {
    await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        status: current === "archived" ? "active" : "archived",
      }),
    });
    toast("Product status updated.");
    loadAll();
  };

  const handleSavePrice = async (product: ProductWithDetails) => {
    const raw = priceEdits[product.id] ?? String(Math.round(product.basePrice / 100));
    const egp = Number(raw);
    if (!Number.isFinite(egp) || egp <= 0) {
      toast("Enter a valid positive price in EGP.", "error");
      return;
    }
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        basePrice: Math.round(egp * 100),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Failed to update price.", "error");
      return;
    }
    toast(`Updated price for ${product.nameEn} to EGP ${egp}.`);
    loadAll();
  };

  const handleDeleteProduct = async (product: ProductWithDetails) => {
    if (
      !confirm(
        `Permanently delete "${product.nameEn}"? This removes all variants, images, and reviews for this item.`
      )
    ) {
      return;
    }
    const res = await fetch(
      `/api/admin/products?productId=${encodeURIComponent(product.id)}`,
      { method: "DELETE" }
    );
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Failed to delete product.", "error");
      return;
    }
    toast(`Deleted "${product.nameEn}".`);
    loadAll();
  };

  const handleSaveVariantStock = async (variantId: string, label: string, currentStock: number) => {
    const raw = stockEdits[variantId] ?? String(currentStock);
    const qty = Number(raw);
    if (!Number.isFinite(qty) || qty < 0) {
      toast("Stock must be 0 or greater.", "error");
      return;
    }
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        variantId,
        stock: Math.floor(qty),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Failed to update stock.", "error");
      return;
    }
    toast(`Stock for ${label} set to ${Math.floor(qty)}.`);
    loadAll();
  };

  const handleCsvImport = async () => {
    if (!csvText.trim()) return;
    setImportingCsv(true);
    try {
      const res = await fetch("/api/admin/products/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv: csvText }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "CSV import failed", "error");
        return;
      }
      setCsvText("");
      toast(`Imported ${data.imported} product(s).`);
      loadAll();
    } finally {
      setImportingCsv(false);
    }
  };

  const handlePrintInvoice = (ord: OrderWithDetails) => {
    const win = window.open("", "_blank", "width=800,height=900");
    if (!win) {
      toast("Allow pop-ups to print invoices.", "error");
      return;
    }
    const rows = ord.items
      .map(
        (i) => `<tr>
          <td style="padding:8px;border-bottom:1px solid #ddd;">${i.nameSnapshot} (${i.color}/${i.size})</td>
          <td style="padding:8px;border-bottom:1px solid #ddd;text-align:center;">${i.skuSnapshot}</td>
          <td style="padding:8px;border-bottom:1px solid #ddd;text-align:center;">${i.quantity}</td>
          <td style="padding:8px;border-bottom:1px solid #ddd;text-align:right;">${formatEGP(i.unitPrice * i.quantity, "en")}</td>
        </tr>`
      )
      .join("");
    win.document.write(`<!doctype html><html><head><title>Invoice ${ord.orderNumber}</title></head>
      <body style="font-family:system-ui,sans-serif;padding:40px;color:#0E0E0E;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0E0E0E;padding-bottom:16px;">
          <div>
            <h1 style="margin:0;letter-spacing:0.08em;">KAIRO</h1>
            <p style="margin:4px 0 0;font-size:12px;color:#555;">Invoice & Packing Slip</p>
          </div>
          <div style="text-align:right;font-size:12px;">
            <strong>${ord.orderNumber}</strong><br/>
            ${formatDate(ord.createdAt, "en")}<br/>
            Status: ${ord.status.toUpperCase()}
          </div>
        </div>
        <div style="margin:24px 0;font-size:13px;">
          <strong>Ship To:</strong><br/>
          ${ord.addressSnapshot.fullName} · ${ord.addressSnapshot.phone}<br/>
          ${ord.addressSnapshot.street}, ${ord.addressSnapshot.building}<br/>
          ${ord.addressSnapshot.city}, ${ord.addressSnapshot.governorate}
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="background:#F4F1EA;">
              <th style="padding:8px;text-align:left;">Item</th>
              <th style="padding:8px;text-align:center;">SKU</th>
              <th style="padding:8px;text-align:center;">Qty</th>
              <th style="padding:8px;text-align:right;">Amount</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <div style="margin-top:24px;text-align:right;font-size:14px;">
          <div>Subtotal: ${formatEGP(ord.subtotal, "en")}</div>
          ${ord.discount > 0 ? `<div>Discount: -${formatEGP(ord.discount, "en")}</div>` : ""}
          <div>Shipping: ${ord.shippingFee === 0 ? "FREE" : formatEGP(ord.shippingFee, "en")}</div>
          <div style="font-size:18px;font-weight:700;margin-top:8px;">Total: ${formatEGP(ord.total, "en")}</div>
        </div>
        <script>window.onload=function(){window.print();}</script>
      </body></html>`);
    win.document.close();
  };

  const handleSaveZone = async (zone: ShippingZoneRecord) => {
    const draft = zoneEdits[zone.id];
    const feeEgp = draft ? Number(draft.feeEgp) : zone.fee / 100;
    const days = draft ? draft.days : zone.estimatedDays;
    if (!Number.isFinite(feeEgp) || feeEgp < 0) return;
    const res = await fetch("/api/admin/management", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "updateZone",
        zoneId: zone.id,
        fee: Math.round(feeEgp * 100),
        estimatedDays: days,
      }),
    });
    if (res.ok) {
      toast(`${zone.governorate} shipping updated.`);
      loadAll();
    }
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "marketing", label: "Marketing", icon: Megaphone },
    { id: "management", label: "Management", icon: Settings },
  ] as const;

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <div className="border-b border-[var(--border)] pb-6 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-accent">
            STORE OPERATIONS · {user.email}
          </p>
          <h1 className="font-editorial text-5xl sm:text-6xl mt-1">
            ADMIN CONSOLE
          </h1>
        </div>
        <Link
          href="/shop"
          className="border border-[var(--border)] px-5 py-2.5 text-xs font-bold uppercase tracking-wider hover:border-accent"
        >
          View Live Storefront
        </Link>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-10">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider border transition ${
                tab === t.id
                  ? "bg-offblack text-ivory border-offblack dark:bg-ivory dark:text-offblack"
                  : "border-[var(--border)] hover:border-accent"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {tab === "overview" && overview && (
        <div className="space-y-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Sales", value: formatEGP(overview.totalSales, locale) },
              { label: "Orders", value: overview.orderCount },
              { label: "Avg. Order Value", value: formatEGP(overview.aov, locale) },
              { label: "Conversion Rate", value: `${overview.conversionRate}%` },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="border border-[var(--border)] bg-[var(--surface)] p-6"
              >
                <p className="text-[11px] uppercase tracking-[0.18em] text-stone-500">
                  {kpi.label}
                </p>
                <p className="font-editorial text-3xl sm:text-4xl mt-2 tabular-nums">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="border border-[var(--border)] p-6 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
                Top Products
              </h2>
              <div className="divide-y divide-[var(--border)]">
                {overview.topProducts.map((tp) => (
                  <div key={tp.name} className="py-3 flex justify-between text-sm">
                    <span>
                      {tp.name}{" "}
                      <span className="text-xs text-stone-500">×{tp.qty}</span>
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatEGP(tp.revenue, locale)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-[var(--border)] p-6 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-2 text-accent">
                <AlertTriangle className="h-4 w-4" />
                Low-Stock Alerts ({overview.lowStock.length})
              </h2>
              <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border)]">
                {overview.lowStock.map((ls) => (
                  <div
                    key={ls.variantId}
                    className="py-2.5 flex justify-between text-xs"
                  >
                    <span>
                      <strong>{ls.productName}</strong> — {ls.color} / {ls.size}
                    </span>
                    <span className="font-bold text-accent">
                      {ls.stock} left
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === "products" && (
        <div className="space-y-10">
          <form
            onSubmit={handleCreateProduct}
            className="border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4"
          >
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-2">
              <Plus className="h-4 w-4 text-accent" />
              Create New Product
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={npNameEn}
                onChange={(e) => setNpNameEn(e.target.value)}
                placeholder="Name (EN)"
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 text-sm"
              />
              <input
                value={npNameAr}
                onChange={(e) => setNpNameAr(e.target.value)}
                placeholder="Name (AR)"
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 text-sm"
              />
              <select
                value={npCat}
                onChange={(e) => setNpCat(e.target.value)}
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
              </select>
              <input
                required
                type="number"
                value={npPriceEgp}
                onChange={(e) => setNpPriceEgp(e.target.value)}
                placeholder="Price (EGP)"
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 text-sm"
              />
              <input
                required
                type="number"
                value={npStock}
                onChange={(e) => setNpStock(e.target.value)}
                placeholder="Stock per size"
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 text-sm"
              />
              <input
                required
                value={npImg}
                onChange={(e) => setNpImg(e.target.value)}
                placeholder="Image URL"
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="bg-accent text-white px-6 py-3 text-xs font-bold uppercase tracking-[0.2em]"
            >
              Add Product
            </button>
          </form>

          {/* Bulk CSV Import */}
          <div className="border border-[var(--border)] p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
                Bulk CSV Import
              </h2>
              <button
                type="button"
                onClick={() =>
                  setCsvText(
                    `nameEn,nameAr,categorySlug,priceEgp,stock,color,sizes,imageUrl,dropTag\n"Nile Zip Hoodie","هودي النيل بسوستة","hoodies",2650,8,"Off-Black","S|M|L|XL","https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85","DROP 04"`
                  )
                }
                className="text-[11px] font-bold uppercase tracking-wider text-accent hover:underline"
              >
                Load Sample CSV
              </button>
            </div>
            <textarea
              rows={3}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="nameEn,nameAr,categorySlug,priceEgp,stock,color,sizes,imageUrl,dropTag"
              className="w-full bg-transparent border border-[var(--border)] p-3 text-xs font-mono outline-none focus:border-accent"
            />
            <button
              type="button"
              disabled={importingCsv || !csvText.trim()}
              onClick={handleCsvImport}
              className="border border-[var(--fg)] px-5 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[var(--fg)] hover:text-[var(--bg)] transition disabled:opacity-40"
            >
              {importingCsv ? "Importing..." : "Import CSV"}
            </button>
          </div>

          <div className="overflow-x-auto border border-[var(--border)]">
            <table className="w-full text-xs text-start">
              <thead className="bg-[var(--surface)] uppercase tracking-wider border-b border-[var(--border)]">
                <tr>
                  <th className="p-3 text-start">Product</th>
                  <th className="p-3 text-start">Price</th>
                  <th className="p-3 text-start">Stock</th>
                  <th className="p-3 text-start">Status</th>
                  <th className="p-3 text-end">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {products.map((p) => {
                  const priceVal =
                    priceEdits[p.id] ?? String(Math.round(p.basePrice / 100));
                  const isAdmin = user.role === "admin";
                  const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
                  const stockOpen = expandedStockId === p.id;
                  return (
                    <tr key={p.id} className="align-top">
                      <td className="p-3 font-semibold">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images[0]?.url}
                            alt={p.nameEn}
                            className="h-10 w-8 object-cover bg-stone-200 shrink-0"
                          />
                          <span>{p.nameEn}</span>
                        </div>
                        {isAdmin && stockOpen && (
                          <div className="mt-3 p-3 bg-[var(--surface)] border border-[var(--border)] space-y-2 font-normal">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                              Stock by Color / Size
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {p.variants.map((v) => {
                                const val = stockEdits[v.id] ?? String(v.stock);
                                return (
                                  <div
                                    key={v.id}
                                    className="flex items-center justify-between gap-2 border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5"
                                  >
                                    <span className="text-[11px] truncate">
                                      <strong>{v.size}</strong> · {v.color}
                                    </span>
                                    <div className="flex items-center gap-1">
                                      <input
                                        type="number"
                                        min={0}
                                        value={val}
                                        onChange={(e) =>
                                          setStockEdits((prev) => ({
                                            ...prev,
                                            [v.id]: e.target.value,
                                          }))
                                        }
                                        aria-label={`${p.nameEn} ${v.color} ${v.size} stock`}
                                        className="w-14 bg-transparent border border-[var(--border)] px-1.5 py-0.5 text-xs tabular-nums focus:border-accent outline-none"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleSaveVariantStock(
                                            v.id,
                                            `${p.nameEn} (${v.color} / ${v.size})`,
                                            v.stock
                                          )
                                        }
                                        className="border border-[var(--border)] px-2 py-0.5 text-[10px] font-bold uppercase hover:border-accent hover:text-accent"
                                      >
                                        Save
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="p-3 tabular-nums">
                        {isAdmin ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-stone-500">EGP</span>
                            <input
                              type="number"
                              min={1}
                              value={priceVal}
                              onChange={(e) =>
                                setPriceEdits((prev) => ({
                                  ...prev,
                                  [p.id]: e.target.value,
                                }))
                              }
                              aria-label={`${p.nameEn} price in EGP`}
                              className="w-24 bg-transparent border border-[var(--border)] px-2 py-1 text-xs tabular-nums focus:border-accent outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleSavePrice(p)}
                              className="border border-[var(--border)] px-2.5 py-1 text-[10px] font-bold uppercase hover:border-accent hover:text-accent transition"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          formatEGP(p.basePrice, locale)
                        )}
                      </td>
                      <td className="p-3 tabular-nums">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{totalStock}</span>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedStockId(stockOpen ? null : p.id)
                              }
                              className="text-[10px] font-bold uppercase tracking-wider text-accent hover:underline"
                            >
                              {stockOpen ? "Close" : "Edit Qty"}
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="p-3 uppercase font-bold text-accent">
                        {p.status}
                      </td>
                      <td className="p-3 text-end">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleArchiveProduct(p.id, p.status)}
                            className="border border-[var(--border)] px-3 py-1 hover:border-accent transition"
                          >
                            {p.status === "archived" ? "Restore" : "Archive"}
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p)}
                              className="border border-accent text-accent px-3 py-1 font-bold uppercase hover:bg-accent hover:text-white transition"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div
              key={ord.id}
              className="border border-[var(--border)] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="font-bold text-sm">
                  {ord.orderNumber}{" "}
                  <span className="text-xs font-normal text-stone-500">
                    · {ord.addressSnapshot.fullName} ({ord.addressSnapshot.governorate})
                  </span>
                </p>
                <p className="text-xs text-stone-500">
                  {ord.email} · {formatDate(ord.createdAt, locale)} ·{" "}
                  <strong>{formatEGP(ord.total, locale)}</strong>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  defaultValue={ord.shipments[0]?.trackingNumber ?? ""}
                  placeholder="Courier Tracking #"
                  onBlur={(e) => {
                    if (e.target.value !== (ord.shipments[0]?.trackingNumber ?? "")) {
                      handleUpdateTracking(ord.id, e.target.value);
                    }
                  }}
                  className="bg-transparent border border-[var(--border)] px-3 py-2 text-xs w-44"
                />
                <select
                  value={ord.status}
                  onChange={(e) =>
                    handleUpdateOrderStatus(ord.id, e.target.value as OrderStatus)
                  }
                  className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2 text-xs font-bold uppercase"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handlePrintInvoice(ord)}
                  className="border border-[var(--border)] px-3 py-2 text-xs font-bold uppercase hover:border-accent"
                >
                  Invoice
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MARKETING */}
      {tab === "marketing" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="border border-[var(--border)] p-6 space-y-5">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
              Discount Codes
            </h2>
            <form onSubmit={handleCreateCoupon} className="flex flex-wrap gap-2">
              <input
                required
                value={cCode}
                onChange={(e) => setCCode(e.target.value)}
                placeholder="CODE (e.g. CAIRO20)"
                className="flex-1 bg-transparent border border-[var(--border)] px-3 py-2 text-xs uppercase"
              />
              <select
                value={cType}
                onChange={(e) => setCType(e.target.value as "percent" | "fixed")}
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2 text-xs"
              >
                <option value="percent">%</option>
                <option value="fixed">EGP</option>
              </select>
              <input
                required
                type="number"
                value={cValue}
                onChange={(e) => setCValue(e.target.value)}
                className="w-20 bg-transparent border border-[var(--border)] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="bg-accent text-white px-4 py-2 text-xs font-bold uppercase"
              >
                Add
              </button>
            </form>
            <div className="divide-y divide-[var(--border)]">
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="py-3 flex items-center justify-between text-xs"
                >
                  <div>
                    <strong className="uppercase">{c.code}</strong> ·{" "}
                    {c.type === "percent"
                      ? `${c.value}%`
                      : formatEGP(c.value, locale)}{" "}
                    <span className="text-stone-500">({c.usedCount} used)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleCoupon(c.id)}
                    className={`px-3 py-1 border text-[10px] font-bold uppercase ${
                      c.active ? "border-accent text-accent" : "opacity-50"
                    }`}
                  >
                    {c.active ? "Active" : "Paused"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            <div className="border border-[var(--border)] p-6 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
                Marquee Banners
              </h2>
              <form onSubmit={handleAddBanner} className="space-y-2">
                <input
                  required
                  value={bEn}
                  onChange={(e) => setBEn(e.target.value)}
                  placeholder="Banner text (EN)"
                  className="w-full bg-transparent border border-[var(--border)] px-3 py-2 text-xs"
                />
                <input
                  value={bAr}
                  onChange={(e) => setBAr(e.target.value)}
                  placeholder="Banner text (AR)"
                  className="w-full bg-transparent border border-[var(--border)] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="bg-offblack text-ivory dark:bg-ivory dark:text-offblack px-4 py-2 text-xs font-bold uppercase"
                >
                  Add Banner
                </button>
              </form>
              <div className="divide-y divide-[var(--border)] text-xs">
                {banners.map((b) => (
                  <div key={b.id} className="py-2 flex justify-between gap-2">
                    <span className="truncate">{b.textEn}</span>
                    <span className="text-accent uppercase font-bold">
                      {b.active ? "ON" : "OFF"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-[var(--border)] p-6 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
                Newsletter Subscribers ({subscribers.length})
              </h2>
              <div className="max-h-40 overflow-y-auto divide-y divide-[var(--border)] text-xs">
                {subscribers.map((s) => (
                  <div key={s.id} className="py-2 flex justify-between">
                    <span>{s.email}</span>
                    <span className="text-stone-500">
                      {formatDate(s.createdAt, locale)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MANAGEMENT */}
      {tab === "management" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="border border-[var(--border)] p-6 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
              Review Moderation ({reviews.length})
            </h2>
            <div className="divide-y divide-[var(--border)]">
              {reviews.map((r) => (
                <div key={r.id} className="py-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <strong>
                      {r.userName} ({r.rating}★)
                    </strong>
                    <button
                      type="button"
                      onClick={() => handleModerateReview(r.id, !r.approved)}
                      className="text-accent font-bold uppercase hover:underline"
                    >
                      {r.approved ? "Hide" : "Approve"}
                    </button>
                  </div>
                  <p className="text-stone-500">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[var(--border)] p-6 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
              Customers ({customers.length})
            </h2>
            <div className="divide-y divide-[var(--border)] text-xs">
              {customers.map((c) => (
                <div key={c.id} className="py-2.5 flex justify-between">
                  <span>
                    <strong>{c.name}</strong> · {c.email}
                  </span>
                  <span className="uppercase text-accent font-bold">{c.role}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[var(--border)] p-6 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
              Shipping Zones ({zones.length})
            </h2>
            <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border)] text-xs">
              {zones.map((z) => {
                const draft = zoneEdits[z.id] ?? {
                  feeEgp: String(Math.round(z.fee / 100)),
                  days: z.estimatedDays,
                };
                return (
                  <div
                    key={z.id}
                    className="py-2 flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="font-medium">
                      {z.governorate} ({z.governorateAr})
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        value={draft.feeEgp}
                        onChange={(e) =>
                          setZoneEdits((prev) => ({
                            ...prev,
                            [z.id]: { ...draft, feeEgp: e.target.value },
                          }))
                        }
                        className="w-16 bg-transparent border border-[var(--border)] px-2 py-1 text-xs tabular-nums"
                        aria-label={`${z.governorate} fee EGP`}
                      />
                      <input
                        type="text"
                        value={draft.days}
                        onChange={(e) =>
                          setZoneEdits((prev) => ({
                            ...prev,
                            [z.id]: { ...draft, days: e.target.value },
                          }))
                        }
                        className="w-20 bg-transparent border border-[var(--border)] px-2 py-1 text-xs"
                        aria-label={`${z.governorate} ETA`}
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveZone(z)}
                        className="border border-[var(--border)] px-2.5 py-1 font-bold uppercase hover:border-accent"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border border-[var(--border)] p-6 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
              Audit Activity Log
            </h2>
            <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border)] text-xs">
              {auditLogs.map((l) => (
                <div key={l.id} className="py-2 space-y-0.5">
                  <div className="flex justify-between">
                    <strong className="text-accent">{l.action}</strong>
                    <span className="text-stone-500">
                      {formatDate(l.createdAt, locale)}
                    </span>
                  </div>
                  <p className="text-stone-500">
                    {l.actorName} · {l.entity}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
