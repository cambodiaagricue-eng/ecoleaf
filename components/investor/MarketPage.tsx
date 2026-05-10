"use client";

import { useLanguage } from "@/components/LanguageProvider";

const CHART_BARS = [
  { label: "Q1", value: 36, year: "2026" },
  { label: "Q2", value: 54, year: "2026" },
  { label: "Q3", value: 68, year: "2026" },
  { label: "Q4", value: 82, year: "2026" },
  { label: "Q1", value: 96, year: "2027" },
];

const COMPARISONS = [
  { market: "Phnom Penh", price: "$1,800/sqm", yield: "7–9%", cgt: "0%",   tag: "Eco Leaf", highlight: true  },
  { market: "Dubai",      price: "$4,200/sqm", yield: "5–7%", cgt: "0%",   tag: null,       highlight: false },
  { market: "Bangkok",    price: "$3,100/sqm", yield: "4–6%", cgt: "3.3%", tag: null,       highlight: false },
  { market: "Ho Chi Minh",price: "$2,500/sqm", yield: "4–5%", cgt: "2%",   tag: null,       highlight: false },
];

export default function MarketPage() {
  const { t } = useLanguage();

  const metrics = [
    { label: t("Capital Growth Index"), value: "+18.4%", period: t("Q1–Q4 2026"),        color: "text-emerald-600" },
    { label: t("Gross Rental Yield"),   value: "7–9%",   period: t("Annual average"),     color: "text-sky-600"    },
    { label: t("Target IRR"),           value: "14.8%",  period: t("Projected"),          color: "text-gold"       },
    { label: t("Zero CGT Until"),       value: "2027",   period: t("Confirmed extension"),color: "text-foreground" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="font-body text-[0.62rem] uppercase tracking-[0.28em] text-gold">{t("Market Intelligence")}</p>
        <h1 className="mt-1.5 font-display text-3xl text-foreground">{t("Cambodia Capital Growth Index")}</h1>
      </div>

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-2xl border border-border bg-white p-5 shadow-[0_8px_24px_-16px_rgba(32,51,42,0.1)]">
            <p className="font-body text-xs uppercase tracking-[0.16em] text-muted-foreground">{m.label}</p>
            <p className={`mt-2 font-body text-3xl font-semibold ${m.color}`}>{m.value}</p>
            <p className="mt-1 font-body text-xs text-muted-foreground">{m.period}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="rounded-2xl border border-border bg-white p-6 shadow-[0_8px_24px_-16px_rgba(32,51,42,0.1)]">
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="font-body text-sm font-semibold text-foreground">{t("Growth Trajectory")}</p>
          <span className="rounded-full bg-emerald-50 px-3 py-1 font-body text-xs font-semibold text-emerald-700">
            +18.4% {t("YTD")}
          </span>
        </div>
        <div className="flex h-52 items-end gap-3 border-b border-border/60 pb-4">
          {CHART_BARS.map((bar, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <span className="font-body text-[0.6rem] font-semibold text-muted-foreground">{bar.value}%</span>
              <div
                className="w-full rounded-t-xl bg-[linear-gradient(180deg,#e9a52b_0%,#1c6a46_100%)]"
                style={{ height: `${(bar.value / 100) * 180}px` }}
              />
              <div className="text-center">
                <span className="block font-body text-xs font-semibold text-foreground">{bar.label}</span>
                <span className="font-body text-[0.58rem] text-muted-foreground">{bar.year}</span>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 font-body text-xs text-muted-foreground">
          * {t("Index based on Eco Leaf capital growth projections. Not financial advice.")}
        </p>
      </div>

      {/* Regional comparison table */}
      <div>
        <div className="mb-5">
          <p className="font-body text-[0.62rem] uppercase tracking-[0.28em] text-gold">{t("Regional Comparison")}</p>
          <h2 className="mt-1.5 font-display text-3xl text-foreground">{t("Cambodia vs. Peer Markets")}</h2>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border">
          <div className="grid grid-cols-[1.5fr_1fr_1fr_1fr] gap-4 border-b border-border bg-[#f9f7f4] px-5 py-3">
            {[t("Market"), t("Price / sqm"), t("Gross Yield"), t("Cap Gains Tax")].map((h) => (
              <span key={h} className="font-body text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">{h}</span>
            ))}
          </div>
          <div className="divide-y divide-border">
            {COMPARISONS.map((row) => (
              <div
                key={row.market}
                className={`grid grid-cols-[1.5fr_1fr_1fr_1fr] items-center gap-4 px-5 py-4 ${row.highlight ? "bg-eco-green/5" : "hover:bg-[#fafaf8]"}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`font-body text-sm font-semibold ${row.highlight ? "text-eco-green" : "text-foreground"}`}>
                    {row.market}
                  </span>
                  {row.tag ? (
                    <span className="rounded-full bg-gold/15 px-2 py-0.5 font-body text-[0.58rem] font-semibold uppercase tracking-[0.1em] text-[#c97800]">
                      {row.tag}
                    </span>
                  ) : null}
                </div>
                <span className="font-body text-sm text-foreground">{row.price}</span>
                <span className={`font-body text-sm font-semibold ${row.highlight ? "text-emerald-600" : "text-foreground"}`}>{row.yield}</span>
                <span className={`font-body text-sm ${row.cgt === "0%" ? "font-semibold text-emerald-600" : "text-foreground"}`}>{row.cgt}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-3 font-body text-xs text-muted-foreground">
          * {t("Figures are indicative. Verify independently before making investment decisions.")}
        </p>
      </div>
    </div>
  );
}
