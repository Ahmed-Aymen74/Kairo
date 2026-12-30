"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProvider";

export function CookieConsent() {
  const { dict } = useApp();
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem("kairo_cookie_consent");
      if (!consent) setShow(true);
    } catch {}
  }, []);

  const choose = (val: "all" | "essential") => {
    try {
      localStorage.setItem("kairo_cookie_consent", val);
    } catch {}
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      role="dialog"
      aria-label={dict.common.cookieTitle}
      className="fixed bottom-4 start-4 end-4 md:start-auto md:end-6 md:max-w-sm z-[100] bg-offblack text-ivory dark:bg-ivory dark:text-offblack border border-stone-700 p-5 shadow-2xl"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent mb-2">
        {dict.common.cookieTitle}
      </p>
      <p className="text-xs leading-relaxed opacity-85 mb-4">
        {dict.common.cookieBody}
      </p>
      <div className="flex items-center gap-2">
        <button
          onClick={() => choose("all")}
          className="flex-1 bg-accent text-white py-2.5 px-4 text-xs font-semibold uppercase tracking-wider hover:bg-accent-hover transition"
        >
          {dict.common.cookieAccept}
        </button>
        <button
          onClick={() => choose("essential")}
          className="flex-1 border border-current/30 py-2.5 px-4 text-xs font-medium uppercase tracking-wider hover:border-current transition"
        >
          {dict.common.cookieDecline}
        </button>
      </div>
    </div>
  );
}
