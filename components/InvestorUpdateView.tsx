"use client";

import BackToAmenitiesButton from "@/components/BackToAmenitiesButton";
import InvestorLeadForm from "@/components/InvestorLeadForm";
import { useLanguage } from "@/components/LanguageProvider";
import { signOut } from "next-auth/react";

type CopyItem = {
  title: string;
  description: string;
};

export default function InvestorUpdateView({
  investorName,
  highlights,
  taxItems,
  dubaiComparison,
}: {
  investorName: string;
  highlights: CopyItem[];
  taxItems: CopyItem[];
  dubaiComparison: CopyItem[];
}) {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,hsl(var(--gold)/0.12),transparent_24%),linear-gradient(180deg,hsl(var(--background))_0%,#f7f3eb_48%,hsl(var(--background))_100%)]">
      <section className="relative overflow-hidden py-24">
        <div className="absolute left-[-8rem] top-16 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute right-[-10rem] top-1/3 h-96 w-96 rounded-full bg-eco-green/10 blur-3xl" />

        <div className="container relative mx-auto px-6">
          <BackToAmenitiesButton href="/#investor-update" />

          <div className="mx-auto mt-10 max-w-5xl text-center">
            <p className="inline-flex rounded-full border border-gold/20 bg-gold/10 px-4 py-1.5 font-body text-[0.62rem] uppercase tracking-[0.32em] text-[#e78200]">
              {t("2026 Investor Update")}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 font-body text-xs uppercase tracking-[0.18em] text-muted-foreground">
              <span>{t("Verified Investor")}: {investorName}</span>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/investor-update" })}
                className="rounded-full border border-border bg-white/90 px-4 py-2 text-foreground transition hover:border-gold hover:text-gold"
              >
                {t("Logout")}
              </button>
            </div>
            <h1 className="mt-6 font-display text-4xl leading-tight text-foreground md:text-6xl">
              {t("The Ultimate Destination for Foreign Capital")}
            </h1>
            <p className="mx-auto mt-6 max-w-3xl font-body text-base leading-8 text-muted-foreground">
              {t(
                "Cambodia is rapidly becoming a standout market in Asia, combining ownership access, tax efficiency, and lower entry prices in a way that feels increasingly rare across mature global cities.",
              )}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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

          <div className="mx-auto mt-14 grid max-w-6xl gap-5 lg:grid-cols-3">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-[1.55rem] border border-border/60 bg-white/85 p-7 shadow-[0_24px_60px_-42px_rgba(32,51,42,0.22)]"
              >
                <h2 className="font-body text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
                  {t(item.title)}
                </h2>
                <p className="mt-5 font-body text-sm leading-7 text-muted-foreground">
                  {t(item.description)}
                </p>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-10 grid max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_90px_-56px_rgba(32,51,42,0.26)] lg:grid-cols-[1.03fr_0.97fr]">
            <div className="relative h-full p-8 md:p-10">
              <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-gold/10 blur-3xl" />
              <h2 className="relative font-display text-3xl text-foreground">
                {t("Unbeatable Tax Environment")}
              </h2>
              <div className="relative mt-8 space-y-7">
                {taxItems.map((item) => (
                  <div key={item.title}>
                    <h3 className="font-body text-sm font-semibold text-foreground">
                      {t(item.title)}
                    </h3>
                    <p className="mt-2 font-body text-sm leading-7 text-muted-foreground">
                      {t(item.description)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative h-full bg-[linear-gradient(180deg,hsl(var(--eco-green))_0%,hsl(var(--eco-dark))_100%)] p-8 text-primary-foreground md:p-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,205,120,0.18),transparent_30%)]" />
              <div className="relative">
                <h2 className="font-display text-3xl text-gold">{t("Cambodia vs. Dubai")}</h2>
                <p className="mt-5 font-body text-sm leading-7 text-primary-foreground/76">
                  {t(
                    "While Dubai is a mature market with peak entry pricing, Phnom Penh still offers earlier-cycle upside for buyers looking for appreciation and healthier cost-to-entry dynamics.",
                  )}
                </p>

                <div className="mt-8 space-y-6">
                  {dubaiComparison.map((item, index) => (
                    <div
                      key={item.title}
                      className={index === dubaiComparison.length - 1 ? "" : "border-b border-white/15 pb-6"}
                    >
                      <h3 className="font-body text-sm font-semibold text-primary-foreground">
                        {t(item.title)}
                      </h3>
                      <p className="mt-3 font-body text-sm leading-7 text-primary-foreground/72">
                        {t(item.description)}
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
                {t("Seamless Entry: We Open Your Bank Account")}
              </h2>
              <p className="mt-3 font-body text-sm leading-7 text-primary-foreground/90">
                {t(
                  "Our team assists investors with local USD bank account support so acquisition, rental collection, and future profit repatriation feel far more straightforward.",
                )}
              </p>
            </div>

            <a
              href="#investor-form"
              className="inline-flex w-full items-center justify-center rounded-full bg-white px-6 py-4 font-body text-xs uppercase tracking-[0.24em] text-[#bd6d00] transition hover:scale-[1.02] md:w-auto"
            >
              {t("Start Investing Today")}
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
