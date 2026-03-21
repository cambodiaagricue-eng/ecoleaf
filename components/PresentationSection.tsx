"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import ScrollReveal from "@/components/ScrollReveal";

type IconProps = {
  className?: string;
};

function DollarIcon({ className = "" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M12 3v18" />
      <path d="M16.5 7.5c0-1.93-2.01-3.5-4.5-3.5S7.5 5.57 7.5 7.5 9.51 11 12 11s4.5 1.57 4.5 3.5S14.49 18 12 18s-4.5-1.57-4.5-3.5" />
    </svg>
  );
}

function KeyIcon({ className = "" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="8" cy="15" r="4" />
      <path d="M12 15h9" />
      <path d="M18 12v6" />
      <path d="M21 13.5v3" />
    </svg>
  );
}

function BankIcon({ className = "" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 9 12 4l9 5" />
      <path d="M4 10h16" />
      <path d="M6 10v7" />
      <path d="M10 10v7" />
      <path d="M14 10v7" />
      <path d="M18 10v7" />
      <path d="M3 20h18" />
    </svg>
  );
}

function CalendarIcon({ className = "" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
      <path d="M4 10h16" />
      <path d="M9 14h3" />
    </svg>
  );
}

function PercentIcon({ className = "" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m19 5-14 14" />
      <circle cx="7" cy="7" r="2.2" />
      <circle cx="17" cy="17" r="2.2" />
    </svg>
  );
}

function TrendIcon({ className = "" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 8h4" />
      <path d="M4 12h7" />
      <path d="M4 16h10" />
      <path d="m14 8 3-3 3 3" />
      <path d="M17 5v10" />
    </svg>
  );
}

const investorHighlights = [
  {
    Icon: DollarIcon,
    title: "US-Dollarized Economy",
    description:
      "Cambodia operates on a dual-currency system heavily dominated by the USD. Property prices, rental income, and resale proceeds are all transacted in USD, eliminating currency exchange risks typically associated with emerging markets.",
    iconWrap: "bg-emerald-100 text-eco-green",
    border: "border-eco-green/25",
  },
  {
    Icon: KeyIcon,
    title: "100% Foreign Ownership",
    description:
      "Through strata titles for condominiums and secure, government-backed trust structures for landed properties, foreign nationals have clear, legal pathways to absolute property control.",
    iconWrap: "bg-amber-100 text-[#e78200]",
    border: "border-[#e78200]/25",
  },
  {
    Icon: BankIcon,
    title: "Unrestricted Capital Flow",
    description:
      "Unlike other Southeast Asian nations, Cambodia allows foreign investors to freely move funds, profits, and dividends in and out of the country without restrictive capital controls.",
    iconWrap: "bg-teal-100 text-teal-700",
    border: "border-teal-700/20",
  },
];

const taxItems = [
  {
    Icon: CalendarIcon,
    title: "Zero Capital Gains Tax (Extended to 2027)",
    description:
      "In a massive win for investors, the 20% CGT on real estate has been deferred to January 1, 2027. Investors who purchase now have a guaranteed window to build equity without this tax burden.",
    iconWrap: "bg-emerald-100 text-eco-green",
  },
  {
    Icon: PercentIcon,
    title: "Stamp Duty Exemptions (Through 2026)",
    description:
      "The 4% transfer tax is heavily reduced or completely exempted for properties under $210,000 until December 31, 2026, drastically lowering your entry transaction costs.",
    iconWrap: "bg-amber-100 text-[#e78200]",
  },
  {
    Icon: TrendIcon,
    title: "Ultra-Low Property Tax",
    description:
      "The annual property tax is virtually negligible compared to Western markets, just 0.1% calculated on 80% of the property's assessed value.",
    iconWrap: "bg-teal-100 text-teal-700",
  },
];

const dubaiComparison = [
  {
    title: "Entry Price & Upside Potential",
    description:
      "Acquire luxury property at Eco Leaf for a fraction of a Dubai equivalent. With rapid infrastructure expansion like Techo International Airport, there is massive room for capital appreciation historically around 5-8% annually.",
  },
  {
    title: "High-Yield Rental Income",
    description:
      "Phnom Penh consistently delivers average gross rental yields between 6.5% and 8%. With demand from diplomats, NGO workers, and multinational executives, Eco Leaf properties are highly attractive to premium tenants.",
  },
  {
    title: "Net Yield Superiority",
    description:
      "Dubai's notoriously high maintenance and service charges eat heavily into profits. Cambodia's holding costs are a fraction of the price, meaning your gross yield stays much closer to your actual net profit.",
  },
];

export default function PresentationSection() {
  const { t } = useLanguage();

  return (
    <section
      id="investor-update"
      className="relative overflow-hidden bg-[radial-gradient(circle_at_top,hsl(var(--gold)/0.12),transparent_26%),linear-gradient(180deg,hsl(var(--background))_0%,#f7f3eb_48%,hsl(var(--background))_100%)] py-24"
    >
      <div className="absolute left-[-6rem] top-24 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
      <div className="absolute right-[-8rem] top-1/3 h-80 w-80 rounded-full bg-eco-green/10 blur-3xl" />

      <div className="container relative mx-auto px-6">
        <ScrollReveal>
          <div className="mx-auto max-w-5xl text-center">
            <p className="mb-4 inline-flex rounded-full border border-gold/20 bg-gold/10 px-4 py-1.5 font-body text-[0.62rem] uppercase tracking-[0.32em] text-[#e78200]">
              {t("2026 Investor Update")}
            </p>
            <h2 className="font-display text-4xl leading-tight text-foreground md:text-6xl">
              {t("The Ultimate Destination for Foreign Capital")}
            </h2>
            <p className="mx-auto mt-6 max-w-3xl font-body text-sm leading-8 text-muted-foreground md:text-base">
              {t(
                "Cambodia is rapidly becoming the standout market in Asia, offering fundamentals and tax advantages that highly developed markets can no longer provide.",
              )}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/investor-update"
                className="rounded-full border border-gold/20 bg-gold/10 px-6 py-3 font-body text-xs uppercase tracking-[0.24em] text-[#bd6d00] transition hover:border-gold hover:bg-gold hover:text-accent-foreground"
              >
                {t("View Full Update")}
              </Link>
              <a
                href="/api/investor-pdf?view=1"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-eco-green/20 bg-background/90 px-6 py-3 font-body text-xs uppercase tracking-[0.24em] text-foreground transition hover:border-gold hover:text-gold"
              >
                {t("Preview Prospectus")}
              </a>
              <a
                href="/api/investor-pdf"
                className="rounded-full bg-gold px-6 py-3 font-body text-xs uppercase tracking-[0.24em] text-accent-foreground transition hover:scale-[1.02]"
              >
                {t("Download Prospectus")}
              </a>
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {investorHighlights.map((item, index) => (
            <ScrollReveal key={item.title} delay={index * 0.08}>
              <div
                className={`rounded-[1.45rem] border ${item.border} bg-[linear-gradient(180deg,white_0%,#fdfbf7_100%)] p-7 shadow-[0_24px_60px_-42px_rgba(32,51,42,0.22)]`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${item.iconWrap}`}
                  >
                    <item.Icon className="h-6 w-6" />
                  </div>
                  <div className="pt-1">
                    <h3 className="font-body text-sm font-semibold uppercase tracking-[0.14em] text-foreground">
                      {t(item.title)}
                    </h3>
                  </div>
                </div>
                <p className="mt-5 font-body text-sm leading-7 text-muted-foreground">
                  {t(item.description)}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-10 grid overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_90px_-56px_rgba(32,51,42,0.26)] lg:grid-cols-[1.03fr_0.97fr]">
          <ScrollReveal className="h-full">
            <div className="relative h-full p-8 md:p-10">
              <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-gold/10 blur-3xl" />
              <h3 className="relative font-display text-3xl text-foreground">
                {t("Unbeatable Tax Environment")}
              </h3>
              <div className="relative mt-8 space-y-7">
                {taxItems.map((item) => (
                  <div key={item.title} className="flex items-start gap-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${item.iconWrap}`}
                    >
                      <item.Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-body text-sm font-semibold text-foreground">
                        {t(item.title)}
                      </h4>
                      <p className="mt-2 font-body text-sm leading-7 text-muted-foreground">
                        {t(item.description)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right" className="h-full">
            <div className="relative h-full bg-[linear-gradient(180deg,hsl(var(--eco-green))_0%,hsl(var(--eco-dark))_100%)] p-8 text-primary-foreground md:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,205,120,0.18),transparent_30%)]" />
              <div className="relative">
                <h3 className="font-display text-3xl text-gold">
                  {t("Cambodia vs. Dubai")}
                </h3>
                <p className="mt-5 font-body text-sm leading-7 text-primary-foreground/76">
                  {t(
                    "While Dubai is a mature market with peak entry prices, Phnom Penh is the \"Market Hiding in Plain Sight\" for 2026. Here is why savvy money is moving here:",
                  )}
                </p>

                <div className="mt-8 space-y-6">
                  {dubaiComparison.map((item, index) => (
                    <div
                      key={item.title}
                      className={
                        index === dubaiComparison.length - 1
                          ? ""
                          : "border-b border-white/15 pb-6"
                      }
                    >
                      <h4 className="font-body text-sm font-semibold text-primary-foreground">
                        {t(item.title)}
                      </h4>
                      <p className="mt-3 font-body text-sm leading-7 text-primary-foreground/72">
                        {t(item.description)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>

      </div>
    </section>
  );
}
