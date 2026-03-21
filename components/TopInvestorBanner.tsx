"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

const SESSION_KEY = "eco-top-investor-banner-closed";

function setBannerOffset(value: string) {
  document.documentElement.style.setProperty("--top-banner-offset", value);
}

export default function TopInvestorBanner() {
  const { t } = useLanguage();
  const bannerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const closed = window.sessionStorage.getItem(SESSION_KEY) === "1";
    setVisible(!closed);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !visible || !bannerRef.current) {
      setBannerOffset("0px");
      return;
    }

    const updateOffset = () => {
      if (!bannerRef.current) {
        return;
      }

      setBannerOffset(`${bannerRef.current.offsetHeight}px`);
    };

    updateOffset();

    const observer = new ResizeObserver(updateOffset);
    observer.observe(bannerRef.current);
    window.addEventListener("resize", updateOffset);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateOffset);
      setBannerOffset("0px");
    };
  }, [ready, visible]);

  const handleClose = () => {
    window.sessionStorage.setItem(SESSION_KEY, "1");
    setVisible(false);
    setBannerOffset("0px");
  };

  if (!ready || !visible) {
    return null;
  }

  return (
    <div
      ref={bannerRef}
      className="fixed inset-x-0 top-0 z-[110] border-b border-white/12 bg-[linear-gradient(135deg,hsl(var(--eco-dark))_0%,hsl(var(--eco-green))_58%,#1f6a44_100%)] text-primary-foreground shadow-[0_18px_50px_-30px_rgba(4,18,10,0.55)]"
    >
      <div className="container flex items-center gap-3 px-4 py-2.5 sm:px-6 md:justify-between">
        <div className="min-w-0 flex-1">
          <p className="font-body text-[0.56rem] uppercase tracking-[0.28em] text-gold">
            {t("Investor Concierge")}
          </p>
          <h2 className="mt-0.5 truncate font-display text-sm text-primary-foreground sm:text-base md:text-lg">
            {t("We Open Your Bank Account")}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href="/investor-update#investor-form"
            className="inline-flex items-center justify-center rounded-full bg-white px-3.5 py-2 font-body text-[0.58rem] uppercase tracking-[0.2em] text-[#bd6d00] transition hover:scale-[1.02] sm:px-4"
          >
            {t("Start Now")}
          </a>
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-primary-foreground/80 transition hover:border-gold hover:text-gold"
            aria-label="Close top investor banner"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-3.5 w-3.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 6 18 18" />
              <path d="M18 6 6 18" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
