"use client";

import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";

export default function BackToAmenitiesButton({
  href = "/#amenities",
}: {
  href?: string;
}) {
  const { t } = useLanguage();
  const router = useRouter();

  const handleClick = () => {
    const sameOriginReferrer =
      typeof document !== "undefined" &&
      document.referrer.startsWith(window.location.origin);

    if (sameOriginReferrer && window.history.length > 1) {
      router.back();
      return;
    }

    window.location.href = href;
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center gap-3 rounded-full border border-border/70 bg-background/80 px-5 py-3 font-body text-xs uppercase tracking-[0.26em] text-foreground transition hover:border-gold hover:text-gold"
    >
      <span aria-hidden="true">&larr;</span>
      {t("Back")}
    </button>
  );
}
