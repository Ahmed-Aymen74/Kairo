"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { CartItemView, Locale, SafeUser } from "@/lib/types";
import { getDictionary, type Dictionary } from "@/lib/i18n/dictionaries";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface AppContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  toggleLocale: () => void;
  dict: Dictionary;
  darkMode: boolean;
  toggleDarkMode: () => void;
  user: SafeUser | null;
  setUser: (u: SafeUser | null) => void;
  refreshSession: () => Promise<void>;
  cartItems: CartItemView[];
  cartSubtotal: number;
  cartCount: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  refreshCart: () => Promise<void>;
  addToCart: (variantId: string, quantity?: number) => Promise<boolean>;
  updateCartQty: (itemId: string, quantity: number) => Promise<void>;
  appliedCoupon: { code: string; discount: number } | null;
  setAppliedCoupon: (c: { code: string; discount: number } | null) => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  toast: (message: string, type?: Toast["type"]) => void;
  toasts: Toast[];
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState<SafeUser | null>(null);
  const [cartItems, setCartItems] = useState<CartItemView[]>([]);
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback(
    (message: string, type: Toast["type"] = "success") => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const applyLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    if (typeof document !== "undefined") {
      document.documentElement.lang = l;
      document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    }
    try {
      localStorage.setItem("kairo_locale", l);
    } catch {}
  }, []);

  const toggleLocale = useCallback(() => {
    applyLocale(locale === "en" ? "ar" : "en");
  }, [locale, applyLocale]);

  const applyDarkMode = useCallback((dark: boolean) => {
    setDarkMode(dark);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", dark);
    }
    try {
      localStorage.setItem("kairo_theme", dark ? "dark" : "light");
    } catch {}
  }, []);

  const toggleDarkMode = useCallback(() => {
    applyDarkMode(!darkMode);
  }, [darkMode, applyDarkMode]);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setCartItems(data.items ?? []);
      setCartSubtotal(data.subtotal ?? 0);
    } catch {}
  }, []);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setWishlistIds((data.items ?? []).map((p: { id: string }) => p.id));
    } catch {}
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setUser(data.user ?? null);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      const savedLocale = localStorage.getItem("kairo_locale");
      if (savedLocale === "ar" || savedLocale === "en") applyLocale(savedLocale);
      const savedTheme = localStorage.getItem("kairo_theme");
      if (savedTheme === "dark") applyDarkMode(true);
    } catch {}
    refreshSession();
    refreshCart();
    refreshWishlist();
  }, [applyLocale, applyDarkMode, refreshSession, refreshCart, refreshWishlist]);

  const addToCart = useCallback(
    async (variantId: string, quantity = 1) => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variantId, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.error ?? "Unable to add item.", "error");
          return false;
        }
        setCartItems(data.items ?? []);
        setCartSubtotal(data.subtotal ?? 0);
        setCartOpen(true);
        toast(locale === "ar" ? "تمت الإضافة إلى الحقيبة" : "Added to bag");
        return true;
      } catch {
        toast("Network error. Please try again.", "error");
        return false;
      }
    },
    [locale, toast]
  );

  const updateCartQty = useCallback(
    async (itemId: string, quantity: number) => {
      try {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId, quantity }),
        });
        if (!res.ok) return;
        const data = await res.json();
        setCartItems(data.items ?? []);
        setCartSubtotal(data.subtotal ?? 0);
      } catch {}
    },
    []
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(
            locale === "ar"
              ? "يرجى تسجيل الدخول لحفظ المفضلة"
              : data.error ?? "Sign in to save wishlist items.",
            "error"
          );
          return;
        }
        setWishlistIds((prev) =>
          data.saved
            ? [...new Set([...prev, productId])]
            : prev.filter((id) => id !== productId)
        );
        toast(
          data.saved
            ? locale === "ar"
              ? "تم الحفظ في المفضلة"
              : "Saved to wishlist"
            : locale === "ar"
              ? "تمت الإزالة من المفضلة"
              : "Removed from wishlist"
        );
      } catch {}
    },
    [locale, toast]
  );

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const dict = getDictionary(locale);

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale: applyLocale,
        toggleLocale,
        dict,
        darkMode,
        toggleDarkMode,
        user,
        setUser,
        refreshSession,
        cartItems,
        cartSubtotal,
        cartCount,
        cartOpen,
        setCartOpen,
        refreshCart,
        addToCart,
        updateCartQty,
        appliedCoupon,
        setAppliedCoupon,
        wishlistIds,
        toggleWishlist,
        toast,
        toasts,
      }}
    >
      {children}
      {/* Toast stack */}
      <div
        aria-live="polite"
        className="fixed bottom-6 start-1/2 z-[120] flex -translate-x-1/2 flex-col gap-2 pointer-events-none rtl:translate-x-1/2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-5 py-3 text-xs font-medium tracking-wider uppercase border shadow-lg pointer-events-auto transition-all ${
              t.type === "error"
                ? "bg-accent text-white border-accent"
                : "bg-offblack text-ivory border-stone-700 dark:bg-ivory dark:text-offblack"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
