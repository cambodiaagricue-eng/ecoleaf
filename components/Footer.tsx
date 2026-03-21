"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(180deg,hsl(var(--eco-green))_0%,hsl(var(--eco-dark))_100%)] py-20 text-primary-foreground">
      <div className="absolute left-1/2 top-0 h-px w-[72%] -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/55 to-transparent" />
      <div className="absolute left-[-5rem] top-8 h-48 w-48 rounded-full bg-gold/10 blur-3xl" />
      <div className="absolute right-[-6rem] bottom-0 h-56 w-56 rounded-full bg-emerald-200/10 blur-3xl" />

      <div className="container relative mx-auto px-6">
        <div className="flex flex-col items-center text-center">
          <p className="font-display text-5xl tracking-[0.08em] text-primary-foreground md:text-7xl">
            Eco <span className="font-bold text-gold">Leaf</span>
          </p>

          <p className="mt-6 max-w-3xl font-display text-2xl italic text-primary-foreground/88 md:text-4xl">
            {t("Voices of Brighter")}
          </p>

          <p className="mt-6 max-w-2xl font-body text-sm leading-7 text-primary-foreground/62 md:text-base">
            {t(
              "A refined address shaped for modern Phnom Penh living, where architectural presence, lifestyle amenities, and long-term investment confidence come together.",
            )}
          </p>

          <div className="mt-10 h-px w-24 bg-gold/45" />

          <p className="mt-10 font-body text-xs uppercase tracking-[0.3em] text-gold/90">
            {t("Phnom Penh, Cambodia")}
          </p>

          <p className="mt-4 max-w-3xl font-body text-xs leading-7 text-primary-foreground/55 md:text-sm">
            Calla Residence (2nd Floor) St.516 Corner St 285, Sangka Boeung Kok
            1, Khan Toul Kok, Phnom Penh, Cambodia
          </p>

          <p className="mt-10 font-body text-[0.72rem] uppercase tracking-[0.28em] text-primary-foreground/38">
            © 2026 BYGCAM. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
