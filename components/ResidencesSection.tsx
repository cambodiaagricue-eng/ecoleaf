"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import ParallaxTiltCard from "@/components/ParallaxTiltCard";
import ScrollReveal from "@/components/ScrollReveal";
import { residences } from "@/data/residences";

const [featuredResidence, ...supportingResidences] = residences;

const residenceHighlights = [
  "Private gardens",
  "Sky amenities",
  "Landscaped streets",
  "Prestige addresses",
];

export default function ResidencesSection() {
  const { t } = useLanguage();

  return (
    <section
      id="residences"
      className="relative overflow-hidden bg-[radial-gradient(circle_at_top,hsl(var(--gold)/0.12),transparent_30%),linear-gradient(180deg,hsl(var(--card))_0%,hsl(var(--background))_100%)] py-24"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />

      <div className="container relative mx-auto px-6">
        <ScrollReveal>
          <p className="mb-3 text-center font-body text-sm uppercase tracking-[0.35em] text-gold">
            {t("Our Collection")}
          </p>
          <h2 className="mb-4 text-center font-display text-3xl text-foreground md:text-5xl">
            {t("Exceptional Residences")}
          </h2>
          <p className="mx-auto mb-16 max-w-3xl text-center font-body text-muted-foreground">
            {t(
              "From grand King Villas to sleek tower condominiums, Eco Leaf offers a home for every aspiration, each shaped with a distinct sense of arrival, privacy, and prestige.",
            )}
          </p>
        </ScrollReveal>

        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.95fr]">
          <ScrollReveal className="h-full">
            <Link href={`/residences/${featuredResidence.slug}`} className="block h-full">
              <ParallaxTiltCard className="group relative h-full min-h-[540px] overflow-hidden rounded-[2rem] border border-white/40 bg-eco-dark text-primary-foreground shadow-[0_32px_80px_-36px_hsl(150_50%_8%/0.65)]">
                <div className="absolute inset-0">
                  <Image
                    src={featuredResidence.img}
                    alt={featuredResidence.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="ken-burns object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(135deg,hsl(150_50%_8%/0.12)_0%,hsl(150_50%_8%/0.72)_55%,hsl(150_50%_8%/0.92)_100%)]" />
                </div>

                <div className="relative flex h-full flex-col justify-between p-6 md:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <div className="rounded-full border border-white/20 bg-white/10 px-4 py-2 font-body text-[0.65rem] uppercase tracking-[0.3em] text-primary-foreground/80 backdrop-blur-sm">
                      {t(featuredResidence.tag)}
                    </div>
                    <div className="rounded-full border border-gold/30 bg-gold/10 px-4 py-2 font-body text-[0.65rem] uppercase tracking-[0.3em] text-gold backdrop-blur-sm">
                      {t(featuredResidence.zone)}
                    </div>
                  </div>

                  <div className="max-w-xl">
                    <p className="mb-4 font-body text-sm uppercase tracking-[0.3em] text-gold/90">
                      {t(featuredResidence.eyebrow)}
                    </p>
                    <h3 className="max-w-md font-display text-4xl leading-tight text-primary-foreground md:text-6xl">
                      {t(featuredResidence.title)}
                    </h3>
                    <p className="mt-4 max-w-lg font-body text-sm leading-7 text-primary-foreground/72 md:text-base">
                      {t(featuredResidence.desc)}
                    </p>

                    <div className="mt-8 grid max-w-lg gap-3 sm:grid-cols-2">
                      <div className="rounded-[1.5rem] border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                        <p className="font-body text-[0.7rem] uppercase tracking-[0.25em] text-primary-foreground/60">
                          {t("Bedrooms")}
                        </p>
                        <p className="mt-2 font-display text-3xl text-primary-foreground">
                          {featuredResidence.beds}
                        </p>
                      </div>
                      <div className="rounded-[1.5rem] border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                        <p className="font-body text-[0.7rem] uppercase tracking-[0.25em] text-primary-foreground/60">
                          {t("Footprint")}
                        </p>
                        <p className="mt-2 font-display text-3xl text-primary-foreground">
                          {featuredResidence.area}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </ParallaxTiltCard>
            </Link>
          </ScrollReveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
            {supportingResidences.map((residence, index) => (
              <ScrollReveal
                key={residence.title}
                delay={index * 0.12}
                direction={index % 2 === 0 ? "right" : "up"}
              >
                <Link href={`/residences/${residence.slug}`} className="block">
                  <ParallaxTiltCard className="group relative min-h-[260px] overflow-hidden rounded-[1.75rem] border border-border/60 bg-background shadow-[0_26px_70px_-40px_hsl(150_40%_22%/0.4)]">
                    <div className="absolute inset-0">
                      <Image
                        src={residence.img}
                        alt={residence.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw"
                        className="ken-burns object-cover transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-eco-dark/90 via-eco-dark/45 to-transparent" />
                    </div>

                    <div className="relative flex h-full flex-col justify-between p-6">
                      <div className="flex items-start justify-between gap-3">
                        <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 font-body text-[0.65rem] uppercase tracking-[0.28em] text-primary-foreground/85 backdrop-blur-sm">
                          {t(residence.tag)}
                        </span>
                        <span className="font-body text-[0.65rem] uppercase tracking-[0.3em] text-gold">
                          {t(residence.zone)}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display text-3xl text-primary-foreground">
                          {t(residence.title)}
                        </h3>
                        <p className="mt-2 font-body text-sm uppercase tracking-[0.24em] text-primary-foreground/60">
                          {residence.beds} {t("Bedrooms")} / {residence.area}
                        </p>
                        <p className="mt-4 max-w-md font-body text-sm leading-6 text-primary-foreground/74">
                          {t(residence.desc)}
                        </p>
                      </div>
                    </div>
                  </ParallaxTiltCard>
                </Link>
              </ScrollReveal>
            ))}

            <ScrollReveal delay={0.24} direction="right">
              <div className="relative overflow-hidden rounded-[1.75rem] border border-gold/25 bg-[linear-gradient(135deg,hsl(var(--background))_0%,hsl(var(--card))_42%,hsl(var(--gold)/0.16)_100%)] p-6 shadow-[0_24px_70px_-48px_hsl(43_80%_50%/0.55)]">
                <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-gold/12 blur-3xl" />
                <p className="relative font-body text-sm uppercase tracking-[0.32em] text-gold">
                  {t("Curated Lifestyle")}
                </p>
                <h3 className="relative mt-4 max-w-sm font-display text-3xl leading-tight text-foreground">
                  {t("A bolder mix of villa calm and tower glamour.")}
                </h3>
                <p className="relative mt-4 max-w-md font-body text-sm leading-7 text-muted-foreground">
                  {t(
                    "Every address is placed inside a master-planned setting designed to feel polished from the first glance to the final detail.",
                  )}
                </p>

                <div className="relative mt-8 grid gap-3 sm:grid-cols-2">
                  {residenceHighlights.map((highlight) => (
                    <div
                      key={highlight}
                      className="rounded-2xl border border-white/60 bg-white/70 px-4 py-3 font-body text-sm text-foreground backdrop-blur-sm"
                    >
                      {t(highlight)}
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
