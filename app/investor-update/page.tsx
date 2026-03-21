import type { Metadata } from "next";
import BackToAmenitiesButton from "@/components/BackToAmenitiesButton";
import InvestorLeadForm from "@/components/InvestorLeadForm";

export const metadata: Metadata = {
  title: "2026 Investor Update | Eco Leaf",
  description:
    "A refined overview of Cambodia's 2026 investor case, ownership access, tax advantages, and the Eco Leaf positioning story.",
};

const highlights = [
  {
    title: "US-Dollarized Economy",
    description:
      "Cambodia operates on a dual-currency system heavily dominated by the USD. Property prices, rental income, and resale proceeds are all transacted in USD, reducing exchange-rate friction for international buyers.",
  },
  {
    title: "100% Foreign Ownership",
    description:
      "Through strata titles for condominiums and secure trust structures for landed property, foreign nationals have clear legal pathways to meaningful long-term property control.",
  },
  {
    title: "Unrestricted Capital Flow",
    description:
      "Cambodia allows funds, profits, and dividends to move in and out of the country with fewer capital-control barriers than many neighboring markets.",
  },
];

const taxItems = [
  {
    title: "Zero Capital Gains Tax (Extended to 2027)",
    description:
      "The 20% CGT on real estate has been deferred to January 1, 2027, creating a clearer runway for investors entering before the deadline.",
  },
  {
    title: "Stamp Duty Exemptions (Through 2026)",
    description:
      "Transfer tax is heavily reduced or exempted for qualifying properties under $210,000 through December 31, 2026, lowering entry costs.",
  },
  {
    title: "Ultra-Low Property Tax",
    description:
      "Annual property tax remains comparatively light at 0.1% calculated on 80% of assessed value, keeping hold costs notably lower than many mature markets.",
  },
];

const dubaiComparison = [
  {
    title: "Entry Price & Upside Potential",
    description:
      "Eco Leaf offers access to luxury real estate at a fraction of Dubai pricing while Phnom Penh continues to build around major infrastructure expansion such as Techo International Airport.",
  },
  {
    title: "High-Yield Rental Income",
    description:
      "Phnom Penh has remained attractive for gross rental yields, supported by diplomats, NGO staff, multinational professionals, and premium local demand.",
  },
  {
    title: "Net Yield Superiority",
    description:
      "Compared with more mature markets, Cambodia's lighter holding costs help preserve more of the spread between gross income and true net return.",
  },
];

export default function InvestorUpdatePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,hsl(var(--gold)/0.12),transparent_24%),linear-gradient(180deg,hsl(var(--background))_0%,#f7f3eb_48%,hsl(var(--background))_100%)]">
      <section className="relative overflow-hidden py-24">
        <div className="absolute left-[-8rem] top-16 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute right-[-10rem] top-1/3 h-96 w-96 rounded-full bg-eco-green/10 blur-3xl" />

        <div className="container relative mx-auto px-6">
          <BackToAmenitiesButton href="/#investor-update" />

          <div className="mx-auto mt-10 max-w-5xl text-center">
            <p className="inline-flex rounded-full border border-gold/20 bg-gold/10 px-4 py-1.5 font-body text-[0.62rem] uppercase tracking-[0.32em] text-[#e78200]">
              2026 Investor Update
            </p>
            <h1 className="mt-6 font-display text-4xl leading-tight text-foreground md:text-6xl">
              The Ultimate Destination for Foreign Capital
            </h1>
            <p className="mx-auto mt-6 max-w-3xl font-body text-base leading-8 text-muted-foreground">
              Cambodia is rapidly becoming a standout market in Asia, combining
              ownership access, tax efficiency, and lower entry prices in a way
              that feels increasingly rare across mature global cities.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="/api/investor-pdf?view=1"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-eco-green/20 bg-background/90 px-6 py-3 font-body text-xs uppercase tracking-[0.24em] text-foreground transition hover:border-gold hover:text-gold"
              >
                Preview Prospectus
              </a>
              <a
                href="/api/investor-pdf"
                className="rounded-full bg-gold px-6 py-3 font-body text-xs uppercase tracking-[0.24em] text-accent-foreground transition hover:scale-[1.02]"
              >
                Download Prospectus
              </a>
            </div>
          </div>

          <div className="mx-auto mt-14 grid max-w-6xl gap-5 lg:grid-cols-3">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-[1.55rem] border border-border/60 bg-white/85 p-7 shadow-[0_24px_60px_-42px_rgba(32,51,42,0.22)]"
              >
                <h2 className="font-body text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
                  {item.title}
                </h2>
                <p className="mt-5 font-body text-sm leading-7 text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-10 grid max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_90px_-56px_rgba(32,51,42,0.26)] lg:grid-cols-[1.03fr_0.97fr]">
            <div className="relative h-full p-8 md:p-10">
              <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-gold/10 blur-3xl" />
              <h2 className="relative font-display text-3xl text-foreground">
                Unbeatable Tax Environment
              </h2>
              <div className="relative mt-8 space-y-7">
                {taxItems.map((item) => (
                  <div key={item.title}>
                    <h3 className="font-body text-sm font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 font-body text-sm leading-7 text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative h-full bg-[linear-gradient(180deg,hsl(var(--eco-green))_0%,hsl(var(--eco-dark))_100%)] p-8 text-primary-foreground md:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,205,120,0.18),transparent_30%)]" />
              <div className="relative">
                <h2 className="font-display text-3xl text-gold">Cambodia vs. Dubai</h2>
                <p className="mt-5 font-body text-sm leading-7 text-primary-foreground/76">
                  While Dubai is a mature market with peak entry pricing,
                  Phnom Penh still offers earlier-cycle upside for buyers
                  looking for appreciation and healthier cost-to-entry dynamics.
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
                      <h3 className="font-body text-sm font-semibold text-primary-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-3 font-body text-sm leading-7 text-primary-foreground/72">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-8 flex max-w-6xl flex-col gap-6 rounded-[1.7rem] bg-[linear-gradient(135deg,#f09710_0%,#e98300_100%)] px-7 py-8 text-primary-foreground shadow-[0_28px_90px_-54px_rgba(238,141,5,0.42)] md:flex-row md:items-center md:justify-between md:px-10">
            <div className="max-w-3xl">
              <h2 className="font-body text-xl font-semibold text-primary-foreground">
                Seamless Entry: We Open Your Bank Account
              </h2>
              <p className="mt-3 font-body text-sm leading-7 text-primary-foreground/90">
                Our team assists investors with local USD bank account support
                so acquisition, rental collection, and future profit
                repatriation feel far more straightforward.
              </p>
            </div>

            <a
              href="#investor-form"
              className="inline-flex w-full items-center justify-center rounded-full bg-white px-6 py-4 font-body text-xs uppercase tracking-[0.24em] text-[#bd6d00] transition hover:scale-[1.02] md:w-auto"
            >
              Start Investing Today
            </a>
          </div>

          <div className="mx-auto mt-8 max-w-6xl">
            <InvestorLeadForm />
          </div>
        </div>
      </section>
    </main>
  );
}
