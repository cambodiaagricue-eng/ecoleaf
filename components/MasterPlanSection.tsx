"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import ScrollReveal from "@/components/ScrollReveal";
import { masterPlanZones } from "@/data/masterplan";

export default function MasterPlanSection() {
  const { t } = useLanguage();
  const [activeZone, setActiveZone] = useState<string | null>(null);

  return (
    <section
      id="masterplan"
      className="relative overflow-hidden bg-[linear-gradient(180deg,hsl(var(--card))_0%,hsl(var(--background))_100%)] py-24"
    >
      <div className="absolute left-[-8rem] top-16 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
      <div className="absolute right-[-10rem] top-1/3 h-96 w-96 rounded-full bg-eco-green/10 blur-3xl" />

      <div className="container relative mx-auto px-6">
        <ScrollReveal>
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-3 font-body text-sm uppercase tracking-[0.3em] text-gold">
              {t("The Vision")}
            </p>
            <h2 className="font-display text-3xl text-foreground md:text-5xl">
              {t("Master Plan")}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl font-body text-muted-foreground">
              {t(
                "Eco Leaf brings villas, tower living, hospitality, and community amenities into one polished address on Hun Sen Boulevard.",
              )}
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <div className="mt-14 overflow-hidden rounded-[2rem] border border-white/50 bg-white/85 p-4 shadow-[0_30px_90px_-54px_hsl(150_40%_22%/0.3)] md:p-6">
            <div className="relative overflow-hidden rounded-[1.6rem]">
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src="/assets/masterplan.jpg"
                  alt={t("Eco Leaf Master Plan")}
                  fill
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-eco-dark/25 via-transparent to-transparent" />
              </div>

              {masterPlanZones.map((zone) => (
                <Link
                  key={zone.slug}
                  href={`/masterplan/${zone.slug}`}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: zone.x, top: zone.y }}
                  onMouseEnter={() => setActiveZone(zone.slug)}
                  onMouseLeave={() =>
                    setActiveZone((current) =>
                      current === zone.slug ? null : current,
                    )
                  }
                  onFocus={() => setActiveZone(zone.slug)}
                  onBlur={() =>
                    setActiveZone((current) =>
                      current === zone.slug ? null : current,
                    )
                  }
                  aria-label={zone.label}
                >
                  <motion.span
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-gold bg-background/80 backdrop-blur-sm md:h-10 md:w-10"
                    whileHover={{
                      scale: 1.12,
                      boxShadow: "0 0 28px hsl(43 80% 50% / 0.48)",
                    }}
                    transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                  >
                    <span className="font-body text-[9px] font-bold uppercase tracking-[0.15em] text-gold md:text-[10px]">
                      {zone.zone}
                    </span>
                  </motion.span>
                </Link>
              ))}

              <AnimatePresence>
                {activeZone ? (
                  (() => {
                    const zone = masterPlanZones.find(
                      (item) => item.slug === activeZone,
                    );

                    if (!zone) {
                      return null;
                    }

                    return (
                      <motion.div
                        key={zone.slug}
                        className="pointer-events-none absolute hidden max-w-[250px] rounded-[1.2rem] border border-gold/25 bg-background/92 p-4 shadow-xl backdrop-blur-md md:block"
                        style={{
                          left: zone.x,
                          top: zone.y,
                          transform: "translate(-50%, -130%)",
                        }}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.22 }}
                      >
                        <div className="mb-2 flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/15 font-body text-[10px] font-bold text-gold">
                            {zone.zone}
                          </span>
                          <h3 className="font-display text-base text-foreground">
                            {t(zone.label)}
                          </h3>
                        </div>
                        <p className="font-body text-xs leading-6 text-muted-foreground">
                          {t(zone.desc)}
                        </p>
                      </motion.div>
                    );
                  })()
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-8 overflow-hidden rounded-[1rem] border border-[#cfc6b7] bg-[linear-gradient(180deg,#f6f1e7_0%,#efe8da_100%)] shadow-[0_18px_50px_-42px_hsl(150_40%_22%/0.2)]">
          <div className="border-b border-dashed border-[#c9bda8] px-5 py-3 md:px-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-body text-[0.62rem] uppercase tracking-[0.34em] text-[#8c7753]">
                  {t("Registered Planning Index")}
                </p>
                <h3 className="mt-2 font-display text-2xl text-foreground">
                  {t("Eco Leaf zone allocation schedule")}
                </h3>
              </div>
              <span className="hidden rounded-full border border-[#c9bda8] bg-[#f9f5ed] px-4 py-2 font-body text-[0.58rem] uppercase tracking-[0.3em] text-muted-foreground md:inline-flex">
                {t("Site Record")}
              </span>
            </div>
          </div>

          <div className="grid gap-0 border-b border-[#d8cfbf] bg-[#f9f5ed] px-5 py-4 md:grid-cols-[0.14fr_0.3fr_1fr_0.18fr] md:px-6">
            <p className="font-body text-[0.62rem] uppercase tracking-[0.28em] text-muted-foreground">
              {t("Zone")}
            </p>
            <p className="font-body text-[0.62rem] uppercase tracking-[0.28em] text-muted-foreground">
              {t("Classification")}
            </p>
            <p className="font-body text-[0.62rem] uppercase tracking-[0.28em] text-muted-foreground">
              {t("Planning Description")}
            </p>
            <p className="hidden text-right font-body text-[0.62rem] uppercase tracking-[0.28em] text-muted-foreground md:block">
              {t("Access")}
            </p>
          </div>

          <div className="divide-y divide-border/70">
            {masterPlanZones.map((zone, index) => (
              <ScrollReveal key={zone.slug} delay={index * 0.06}>
                <Link
                  href={`/masterplan/${zone.slug}`}
                  className="group relative block px-5 py-5 transition hover:bg-[#fbf7ef] md:px-6"
                >
                  <div className="grid items-start gap-4 md:grid-cols-[0.14fr_0.3fr_1fr_0.18fr] md:gap-5">
                    <div className="flex items-center gap-3 md:block">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#c7b187] bg-[#f5e8c6] font-body text-xs font-semibold uppercase tracking-[0.16em] text-[#8a6a18] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
                        {zone.zone}
                      </span>
                      <div className="md:hidden">
                        <p className="font-body text-[0.62rem] uppercase tracking-[0.24em] text-[#8c7753]">
                          {t(zone.eyebrow)}
                        </p>
                        <h3 className="mt-1 font-display text-xl text-foreground transition group-hover:text-[#6e5621]">
                          {t(zone.label)}
                        </h3>
                      </div>
                    </div>

                    <div>
                      <div className="hidden md:block">
                        <p className="font-body text-[0.62rem] uppercase tracking-[0.24em] text-[#8c7753]">
                          {t(zone.eyebrow)}
                        </p>
                        <h3 className="mt-2 font-display text-xl text-foreground transition group-hover:text-[#6e5621]">
                          {t(zone.label)}
                        </h3>
                      </div>
                    </div>

                    <div>
                      <p className="font-body text-sm leading-6 text-muted-foreground">
                        {t(zone.desc)}
                      </p>
                    </div>

                    <div className="flex items-center md:justify-end">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#d5cab8] bg-[#fffdf8] text-foreground/65 transition group-hover:border-[#bfa16a] group-hover:text-[#8a6a18]">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-4 w-4"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M7 17 17 7" />
                          <path d="M9 7h8v8" />
                        </svg>
                      </div>
                    </div>
                  </div>

                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
