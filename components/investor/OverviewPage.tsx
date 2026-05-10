"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

type CopyItem = { title: string; description: string };

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-5 ${accent ? "border border-gold/30 bg-gold/8" : "border border-white/12 bg-white/8"}`}
    >
      <p className="font-body text-[0.65rem] uppercase tracking-[0.22em] text-white/50">
        {label}
      </p>
      <p className={`mt-2.5 font-body text-2xl font-semibold ${accent ? "text-gold" : "text-white"}`}>
        {value}
      </p>
      {sub ? <p className="mt-1 font-body text-xs text-white/40">{sub}</p> : null}
    </div>
  );
}

function InfoCard({ title, description }: CopyItem) {
  const { t } = useLanguage();
  return (
    <div className="group rounded-2xl border border-border bg-white p-5 transition-shadow hover:shadow-[0_16px_40px_-20px_rgba(32,51,42,0.18)]">
      <div className="mb-3 h-px w-8 bg-gold/60 transition-all duration-300 group-hover:w-14" />
      <h3 className="font-body text-sm font-semibold uppercase tracking-[0.13em] text-foreground">
        {t(title)}
      </h3>
      <p className="mt-3 font-body text-sm leading-7 text-muted-foreground">
        {t(description)}
      </p>
    </div>
  );
}

function Pagination({
  page,
  pageCount,
  onPage,
}: {
  page: number;
  pageCount: number;
  onPage: (n: number) => void;
}) {
  if (pageCount <= 1) return null;
  return (
    <div className="mt-6 flex items-center justify-between gap-4">
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onPage(page - 1)}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-border font-body text-xs transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Previous page"
      >
        ‹
      </button>
      <div className="flex items-center gap-1.5">
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onPage(n)}
            className={`h-8 min-w-[2rem] rounded-full px-2 font-body text-xs font-semibold transition ${
              n === page
                ? "bg-gold text-accent-foreground shadow-sm"
                : "border border-border text-muted-foreground hover:border-gold hover:text-gold"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={page === pageCount}
        onClick={() => onPage(page + 1)}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-border font-body text-xs transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Next page"
      >
        ›
      </button>
    </div>
  );
}

const INFO_PER_PAGE = 6;

export default function OverviewPage({
  investorName,
  paidTotal,
  pendingTotal,
  highlights,
  taxItems,
  dubaiComparison,
}: {
  investorName: string;
  paidTotal: number;
  pendingTotal: number;
  highlights: CopyItem[];
  taxItems: CopyItem[];
  dubaiComparison: CopyItem[];
}) {
  const { t } = useLanguage();
  const [infoPage, setInfoPage] = useState(1);
  const allInfo = [...highlights, ...taxItems, ...dubaiComparison];
  const infoPageCount = Math.ceil(allInfo.length / INFO_PER_PAGE);
  const visibleInfo = allInfo.slice(
    (infoPage - 1) * INFO_PER_PAGE,
    infoPage * INFO_PER_PAGE,
  );

  return (
    <div className="space-y-8">
      {/* Hero welcome card */}
      <div className="overflow-hidden rounded-[1.8rem] bg-[linear-gradient(135deg,#173f2b_0%,#0d241a_100%)] p-7 shadow-[0_30px_80px_-40px_rgba(16,45,31,0.5)] md:p-9">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/15 px-3 py-1 font-body text-[0.6rem] uppercase tracking-[0.3em] text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {t("Verified Investor")}
            </span>
            <h2 className="mt-4 font-display text-4xl text-white md:text-5xl">
              {t("Welcome back,")}{" "}
              <span className="text-gold">{investorName}</span>
            </h2>
            <p className="mt-4 font-body text-sm leading-7 text-white/65">
              {t(
                "Track Cambodia market signals, manage your Eco Leaf commitments, and launch secure PPCBank payment links from one place.",
              )}
            </p>
          </div>
          <a
            href="/api/investor-pdf?view=1"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 rounded-full border border-white/20 px-5 py-3 font-body text-xs uppercase tracking-[0.18em] text-white/80 transition hover:border-gold hover:text-gold"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
              <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" />
              <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8Zm8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
            </svg>
            {t("View Prospectus")}
          </a>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          <StatCard label={t("Paid Capital")} value={formatCurrency(paidTotal)} sub={t("Confirmed")} />
          <StatCard label={t("Pending")} value={formatCurrency(pendingTotal)} sub={t("Awaiting payment")} />
          <StatCard label={t("Target IRR")} value="14.8%" sub={t("Projected")} accent />
          <StatCard label={t("Capital Growth")} value="+18.4%" sub={t("Q1–Q4 index")} accent />
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { title: t("Zero Capital Gains Tax"), sub: t("Extended to 2027"), icon: "0%" },
          { title: t("Annual Property Tax"), sub: t("0.1% of assessed value"), icon: "0.1%" },
          { title: t("Foreign Ownership"), sub: t("100% via strata title"), icon: "100%" },
        ].map((item) => (
          <div
            key={item.title}
            className="flex items-center gap-4 rounded-2xl border border-border bg-white p-5 shadow-[0_8px_30px_-16px_rgba(32,51,42,0.12)]"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#173f2b,#0d241a)] font-body text-xs font-bold text-gold">
              {item.icon}
            </div>
            <div>
              <p className="font-body text-sm font-semibold text-foreground">{item.title}</p>
              <p className="mt-0.5 font-body text-xs text-muted-foreground">{item.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Paginated info cards */}
      <div>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="font-body text-[0.62rem] uppercase tracking-[0.28em] text-gold">
              {t("Investor Intelligence")}
            </p>
            <h2 className="mt-1.5 font-display text-3xl text-foreground">
              {t("Market Highlights")}
            </h2>
          </div>
          <span className="font-body text-xs text-muted-foreground">
            {t("Page")} {infoPage}/{infoPageCount}
          </span>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleInfo.map((item) => (
            <InfoCard key={item.title} {...item} />
          ))}
        </div>
        <Pagination page={infoPage} pageCount={infoPageCount} onPage={setInfoPage} />
      </div>
    </div>
  );
}
