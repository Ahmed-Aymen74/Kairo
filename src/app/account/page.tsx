"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogOut, Package, MapPin, Heart, Star, Bell, Trash2, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import type { AddressRecord, OrderWithDetails, ProductWithDetails } from "@/lib/types";
import { formatDate, formatEGP } from "@/lib/format";
import { ProductCard } from "@/components/ui/ProductCard";

export default function AccountPage() {
  const { locale, dict, user, setUser, refreshSession, refreshCart, toast } = useApp();

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [tab, setTab] = useState<"profile" | "orders" | "addresses" | "wishlist" | "notifications">("profile");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [busy, setBusy] = useState(false);

  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [addresses, setAddresses] = useState<AddressRecord[]>([]);
  const [wishlist, setWishlist] = useState<ProductWithDetails[]>([]);

  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");

  // New address form
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrGov, setAddrGov] = useState("Cairo");
  const [addrCity, setAddrCity] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrBuilding, setAddrBuilding] = useState("");
  const [addrPhone, setAddrPhone] = useState("");

  useEffect(() => {
    if (!user) return;
    setEditName(user.name);
    setEditPhone(user.phone ?? "");
    fetch("/api/orders").then((r) => r.json()).then((d) => setOrders(d.orders ?? [])).catch(() => {});
    fetch("/api/account/addresses").then((r) => r.json()).then((d) => setAddresses(d.addresses ?? [])).catch(() => {});
    fetch("/api/wishlist").then((r) => r.json()).then((d) => setWishlist(d.items ?? [])).catch(() => {});
  }, [user]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const endpoint = authMode === "login" ? "/api/auth/session" : "/api/auth/register";
      const payload =
        authMode === "login"
          ? { email, password, rememberMe }
          : { name, email, phone: phone || undefined, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? dict.common.error, "error");
        return;
      }
      setUser(data.user);
      await refreshCart();
      toast(authMode === "login" ? "Welcome back!" : "Account created!");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    setUser(null);
    await refreshCart();
    toast("Signed out.");
  };

  const handleLogoutAll = async () => {
    await fetch("/api/auth/logout-all", { method: "POST" });
    setUser(null);
    toast("Signed out from all devices.");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, phone: editPhone }),
    });
    const d = await res.json();
    if (res.ok) {
      setUser(d.user);
      toast("Profile updated.");
    }
  };

  const handleTogglePref = async (key: "notifyDrops" | "notifyOrders" | "notifyMarketing") => {
    if (!user) return;
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [key]: !user[key] }),
    });
    const d = await res.json();
    if (res.ok) {
      setUser(d.user);
      toast("Preferences saved.");
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Delete your account permanently? This cannot be undone.")) return;
    const res = await fetch("/api/account/profile", { method: "DELETE" });
    if (res.ok) {
      setUser(null);
      toast("Account deleted.");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: addrLabel,
        governorate: addrGov,
        city: addrCity,
        street: addrStreet,
        building: addrBuilding,
        phone: addrPhone,
        isDefault: addresses.length === 0,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setAddresses((prev) => [...prev, d.address]);
      setAddrCity("");
      setAddrStreet("");
      setAddrBuilding("");
      setAddrPhone("");
      toast("Address saved.");
    } else {
      toast(d.error ?? "Could not save address.", "error");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      toast("Address removed.");
    }
  };

  const handleRequestReturn = async (
    orderItemId: string,
    orderNumber: string
  ) => {
    const reason = prompt("Reason for return or exchange:");
    if (!reason || reason.trim().length < 4) return;
    const res = await fetch("/api/account/returns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderItemId, orderNumber, reason }),
    });
    const d = await res.json();
    if (res.ok) {
      toast("Return request submitted.");
    } else {
      toast(d.error ?? "Failed to submit return.", "error");
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 lg:py-24">
        <div className="flex border-b border-[var(--border)] mb-8">
          <button
            type="button"
            onClick={() => setAuthMode("login")}
            className={`flex-1 pb-3 text-xs font-bold uppercase tracking-[0.2em] border-b-2 transition ${
              authMode === "login"
                ? "border-accent text-accent"
                : "border-transparent text-stone-500"
            }`}
          >
            {dict.account.login}
          </button>
          <button
            type="button"
            onClick={() => setAuthMode("register")}
            className={`flex-1 pb-3 text-xs font-bold uppercase tracking-[0.2em] border-b-2 transition ${
              authMode === "register"
                ? "border-accent text-accent"
                : "border-transparent text-stone-500"
            }`}
          >
            {dict.account.register}
          </button>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {authMode === "register" && (
            <>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={dict.account.name}
                className="w-full bg-transparent border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-accent"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={dict.account.phone}
                className="w-full bg-transparent border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-accent"
              />
            </>
          )}
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={dict.account.email}
            className="w-full bg-transparent border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-accent"
          />
          <input
            required
            type="password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={dict.account.password}
            className="w-full bg-transparent border border-[var(--border)] px-4 py-3 text-sm outline-none focus:border-accent"
          />
          {authMode === "login" && (
            <label className="flex items-center gap-2 text-xs text-stone-500">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="accent-[#E4571E]"
              />
              {dict.account.rememberMe}
            </label>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full bg-accent text-white py-4 text-xs font-bold uppercase tracking-[0.22em] hover:bg-accent-hover transition"
          >
            {authMode === "login" ? dict.account.login : dict.account.register}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <div className="border-b border-[var(--border)] pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
            {user.role.toUpperCase()} · {user.loyaltyPoints} {dict.account.loyalty}
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl mt-1">{user.name}</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          {(user.role === "admin" || user.role === "staff") && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 bg-accent text-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider"
            >
              <ShieldCheck className="h-4 w-4" />
              {dict.nav.admin}
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 border border-[var(--border)] px-5 py-2.5 text-xs font-bold uppercase tracking-wider hover:border-accent"
          >
            <LogOut className="h-4 w-4" />
            {dict.account.logout}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { id: "profile", label: dict.account.profile, icon: Star },
          { id: "orders", label: dict.account.orders, icon: Package },
          { id: "addresses", label: dict.account.addresses, icon: MapPin },
          { id: "wishlist", label: dict.account.wishlist, icon: Heart },
          { id: "notifications", label: dict.account.preferences, icon: Bell },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border transition ${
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

      {tab === "profile" && (
        <div className="max-w-lg space-y-8">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <label className="block space-y-1 text-xs uppercase tracking-wider">
              <span>{dict.account.name}</span>
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full bg-transparent border border-[var(--border)] px-4 py-3 text-sm normal-case outline-none focus:border-accent"
              />
            </label>
            <label className="block space-y-1 text-xs uppercase tracking-wider">
              <span>{dict.account.phone}</span>
              <input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full bg-transparent border border-[var(--border)] px-4 py-3 text-sm normal-case outline-none focus:border-accent"
              />
            </label>
            <button
              type="submit"
              className="bg-offblack text-ivory dark:bg-ivory dark:text-offblack px-6 py-3 text-xs font-bold uppercase tracking-[0.2em]"
            >
              {dict.account.saveChanges}
            </button>
          </form>

          <div className="pt-6 border-t border-[var(--border)] flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleLogoutAll}
              className="border border-[var(--border)] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider hover:border-accent"
            >
              {dict.account.logoutAll}
            </button>
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="inline-flex items-center gap-1.5 border border-accent text-accent px-4 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-accent hover:text-white transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {dict.account.deleteAccount}
            </button>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-sm text-stone-500">{dict.account.noOrders}</p>
          ) : (
            orders.map((ord) => (
              <div key={ord.id} className="border border-[var(--border)] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-sm">{ord.orderNumber}</span>
                    <span className="mx-2 text-stone-400">·</span>
                    <span className="text-xs text-stone-500">
                      {formatDate(ord.createdAt, locale)}
                    </span>
                  </div>
                  <span className="bg-[var(--surface)] border border-[var(--border)] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-accent">
                    {ord.status}
                  </span>
                </div>
                <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                  {ord.items.map((item) => (
                    <div
                      key={item.id}
                      className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <span>
                        {item.nameSnapshot} ({item.color} / {item.size}) × {item.quantity}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="tabular-nums">
                          {formatEGP(item.unitPrice * item.quantity, locale)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleRequestReturn(item.id, ord.orderNumber)
                          }
                          className="text-[10px] font-bold uppercase tracking-wider text-accent hover:underline"
                        >
                          Return
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--border)]">
                  <span className="text-stone-500">
                    {ord.items.length} items · {ord.shipments[0]?.courier ?? "Bosta Express"}
                    {ord.shipments[0]?.trackingNumber ? ` (${ord.shipments[0].trackingNumber})` : ""}
                  </span>
                  <span className="font-bold tabular-nums">
                    {formatEGP(ord.total, locale)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "addresses" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((a) => (
              <div
                key={a.id}
                className="border border-[var(--border)] p-5 text-xs flex justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="font-bold uppercase tracking-wider text-accent">
                    {a.label ?? "Address"} {a.isDefault ? "· DEFAULT" : ""}
                  </p>
                  <p>
                    {a.street}, {a.building}
                  </p>
                  <p>
                    {a.city}, {a.governorate}
                  </p>
                  <p className="text-stone-500">{a.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(a.id)}
                  className="text-stone-400 hover:text-accent self-start"
                  aria-label="Delete address"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="max-w-xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4"
          >
            <h2 className="text-xs font-bold uppercase tracking-[0.2em]">
              Add New Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                placeholder="Label (Home / Work)"
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 text-xs"
              />
              <input
                required
                value={addrGov}
                onChange={(e) => setAddrGov(e.target.value)}
                placeholder="Governorate"
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 text-xs"
              />
              <input
                required
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                placeholder="City / Area"
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 text-xs"
              />
              <input
                required
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value)}
                placeholder="Phone"
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 text-xs"
              />
              <input
                required
                value={addrStreet}
                onChange={(e) => setAddrStreet(e.target.value)}
                placeholder="Street"
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 text-xs"
              />
              <input
                required
                value={addrBuilding}
                onChange={(e) => setAddrBuilding(e.target.value)}
                placeholder="Building / Apt"
                className="bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 text-xs"
              />
            </div>
            <button
              type="submit"
              className="bg-accent text-white px-6 py-2.5 text-xs font-bold uppercase tracking-[0.2em]"
            >
              Save Address
            </button>
          </form>
        </div>
      )}

      {tab === "wishlist" && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {wishlist.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
          {wishlist.length === 0 && (
            <p className="text-sm text-stone-500 col-span-full">
              {locale === "ar" ? "المفضلة فارغة." : "Your wishlist is empty."}
            </p>
          )}
        </div>
      )}

      {tab === "notifications" && (
        <div className="max-w-md space-y-4">
          {[
            { key: "notifyDrops" as const, label: "New Drop Early Access Alerts" },
            { key: "notifyOrders" as const, label: "Order & Courier Updates" },
            { key: "notifyMarketing" as const, label: "Editorial Campaigns & Offers" },
          ].map((pref) => (
            <label
              key={pref.key}
              className="flex items-center justify-between border border-[var(--border)] p-4 cursor-pointer"
            >
              <span className="text-sm">{pref.label}</span>
              <input
                type="checkbox"
                checked={user[pref.key]}
                onChange={() => handleTogglePref(pref.key)}
                className="h-4 w-4 accent-[#E4571E]"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
