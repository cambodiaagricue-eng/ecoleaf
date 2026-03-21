"use client";

import { useEffect, useMemo, useState } from "react";
import AdminLeadTable, { type AdminLeadRow } from "@/components/admin/AdminLeadTable";
import AdminLogoutButton from "@/components/admin/AdminLogoutButton";

type StatusCounts = {
  new: number;
  reviewed: number;
  contacted: number;
};

type InterestMixItem = {
  _id: string;
  count: number;
};

type MonthlyActivityItem = {
  label: string;
  enquiries: number;
  investors: number;
  total: number;
};

type DashboardData = {
  totals: {
    enquiryTotal: number;
    investorTotal: number;
    leadTotal: number;
    recentTotal: number;
  };
  enquiries: AdminLeadRow[];
  investors: AdminLeadRow[];
  enquiryPageCount: number;
  investorPageCount: number;
  investorInterestMix: InterestMixItem[];
  enquiryStatuses: StatusCounts;
  investorStatuses: StatusCounts;
  monthlyActivity: MonthlyActivityItem[];
};

type TabKey = "overview" | "investors" | "enquiries";
type ThemeKey = "estate" | "midnight" | "sand";

const THEME_STORAGE_KEY = "eco-admin-theme";

function StatusCard({
  label,
  value,
  tone,
  textTone,
}: {
  label: string;
  value: number;
  tone: string;
  textTone: string;
}) {
  return (
    <div className={`rounded-[1.4rem] border ${tone} p-4 md:p-5 backdrop-blur-sm`}>
      <p className={`font-body text-[0.62rem] uppercase tracking-[0.24em] ${textTone}`}>
        {label}
      </p>
      <p className={`mt-3 font-display text-3xl md:text-4xl ${textTone.includes("foreground") ? "text-primary-foreground" : "text-foreground"}`}>
        {value}
      </p>
    </div>
  );
}

function PieChart({
  title,
  items,
  theme,
}: {
  title: string;
  items: Array<{ label: string; value: number; color: string }>;
  theme: ThemeKey;
}) {
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const themeClasses = {
    estate: {
      shell: "border-border/60 bg-white/90",
      stroke: "#ece7dc",
      item: "border-border/70 bg-[#fbfaf7]",
      valueText: "text-foreground",
      mutedText: "text-muted-foreground",
    },
    midnight: {
      shell: "border-slate-700/70 bg-[linear-gradient(180deg,#0f172a_0%,#111827_100%)] text-slate-100",
      stroke: "#1f2937",
      item: "border-slate-700/70 bg-slate-900/70",
      valueText: "text-slate-100",
      mutedText: "text-slate-400",
    },
    sand: {
      shell: "border-[#d9ccb8] bg-[linear-gradient(180deg,#fffaf1_0%,#f7f0e3_100%)]",
      stroke: "#e6dccb",
      item: "border-[#dfd1bc] bg-[#fbf5ea]",
      valueText: "text-foreground",
      mutedText: "text-muted-foreground",
    },
  }[theme];

  return (
    <div className={`rounded-[1.6rem] border p-4 shadow-[0_22px_70px_-52px_rgba(32,51,42,0.22)] md:p-6 ${themeClasses.shell}`}>
      <p className="font-body text-xs uppercase tracking-[0.24em] text-gold">
        {title}
      </p>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="relative mx-auto h-28 w-28 shrink-0 md:h-36 md:w-36">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={themeClasses.stroke}
              strokeWidth="16"
            />
            {items.map((item) => {
              const segment = (item.value / total) * circumference;
              const dashArray = `${segment} ${circumference - segment}`;
              const dashOffset = -offset;
              offset += segment;

              return (
                <circle
                  key={item.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={item.color}
                  strokeWidth="16"
                  strokeDasharray={dashArray}
                  strokeDashoffset={dashOffset}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className={`font-display text-2xl md:text-3xl ${themeClasses.valueText}`}>{total}</p>
            <p className={`font-body text-[0.58rem] uppercase tracking-[0.18em] ${themeClasses.mutedText}`}>
              leads
            </p>
          </div>
        </div>

        <div className="flex-1 space-y-3">
          {items.map((item) => (
            <div
              key={item.label}
              className={`flex items-center justify-between rounded-[0.95rem] border px-3 py-2.5 ${themeClasses.item}`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className={`font-body text-sm ${themeClasses.valueText}`}>{item.label}</span>
              </div>
              <span className={`font-body text-sm font-semibold ${themeClasses.valueText}`}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ActivityChart({
  monthlyActivity,
  theme,
}: {
  monthlyActivity: MonthlyActivityItem[];
  theme: ThemeKey;
}) {
  const chartMax = Math.max(...monthlyActivity.map((item) => item.total), 1);

  const themeClasses = {
    estate: {
      shell: "border-border/60 bg-white/90",
      title: "text-foreground",
      muted: "text-muted-foreground",
    },
    midnight: {
      shell: "border-slate-700/70 bg-[linear-gradient(180deg,#0f172a_0%,#111827_100%)]",
      title: "text-slate-100",
      muted: "text-slate-400",
    },
    sand: {
      shell: "border-[#d9ccb8] bg-[linear-gradient(180deg,#fffaf1_0%,#f7f0e3_100%)]",
      title: "text-foreground",
      muted: "text-muted-foreground",
    },
  }[theme];

  return (
    <div className={`rounded-[1.6rem] border p-4 shadow-[0_22px_70px_-52px_rgba(32,51,42,0.22)] md:p-6 ${themeClasses.shell}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-body text-xs uppercase tracking-[0.24em] text-gold">
            Lead Activity
          </p>
          <h2 className={`mt-2 font-display text-2xl md:text-3xl ${themeClasses.title}`}>
            Monthly inflow
          </h2>
        </div>
        <div className={`flex items-center gap-3 font-body text-[0.62rem] uppercase tracking-[0.18em] ${themeClasses.muted}`}>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-gold" />
            Investor
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-eco-green" />
            Enquiry
          </span>
        </div>
      </div>

      <div className="mt-6 grid h-[180px] grid-cols-6 items-end gap-2 md:h-[240px] md:gap-4">
        {monthlyActivity.map((item) => (
          <div key={item.label} className="flex h-full flex-col justify-end gap-2 md:gap-3">
            <div className="flex h-full items-end justify-center gap-1.5 md:gap-2">
              <div
                className="w-full max-w-5 rounded-t-xl bg-gold/85 md:max-w-7 md:rounded-t-2xl"
                style={{
                  height: `${Math.max(10, (item.investors / chartMax) * 100)}%`,
                }}
              />
              <div
                className="w-full max-w-5 rounded-t-xl bg-eco-green md:max-w-7 md:rounded-t-2xl"
                style={{
                  height: `${Math.max(10, (item.enquiries / chartMax) * 100)}%`,
                }}
              />
            </div>
            <div className="text-center">
              <p className={`font-body text-[0.62rem] uppercase tracking-[0.16em] md:text-xs ${themeClasses.title}`}>
                {item.label}
              </p>
              <p className={`mt-1 font-body text-[0.68rem] md:text-xs ${themeClasses.muted}`}>
                {item.total}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function InterestGrid({
  items,
  theme,
}: {
  items: InterestMixItem[];
  theme: ThemeKey;
}) {
  const themeClasses = {
    estate: {
      shell: "border-border/60 bg-white/90",
      card: "border-border/70 bg-[#fbfaf7]",
      title: "text-foreground",
      muted: "text-muted-foreground",
    },
    midnight: {
      shell: "border-slate-700/70 bg-[linear-gradient(180deg,#0f172a_0%,#111827_100%)]",
      card: "border-slate-700/70 bg-slate-900/70",
      title: "text-slate-100",
      muted: "text-slate-400",
    },
    sand: {
      shell: "border-[#d9ccb8] bg-[linear-gradient(180deg,#fffaf1_0%,#f7f0e3_100%)]",
      card: "border-[#dfd1bc] bg-[#fbf5ea]",
      title: "text-foreground",
      muted: "text-muted-foreground",
    },
  }[theme];

  return (
    <div className={`rounded-[1.6rem] border p-4 shadow-[0_22px_70px_-52px_rgba(32,51,42,0.22)] md:p-6 ${themeClasses.shell}`}>
      <p className="font-body text-xs uppercase tracking-[0.24em] text-gold">
        Investor Mix
      </p>
      <h2 className={`mt-2 font-display text-2xl md:text-3xl ${themeClasses.title}`}>
        Demand themes
      </h2>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {items.length ? (
          items.map((item, index) => (
            <div
              key={item._id}
              className={`rounded-[1.1rem] border p-4 ${themeClasses.card}`}
            >
              <div
                className={`h-2 rounded-full ${index % 2 === 0 ? "bg-gold" : "bg-eco-green"}`}
              />
              <p className={`mt-4 font-body text-sm ${themeClasses.title}`}>
                {item._id || "Unspecified"}
              </p>
              <p className={`mt-2 font-display text-3xl ${themeClasses.title}`}>{item.count}</p>
            </div>
          ))
        ) : (
          <p className={`font-body text-sm leading-7 ${themeClasses.muted}`}>
            Investor demand data will appear here once leads start arriving.
          </p>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboardView({
  data,
  enquiryPage,
  investorPage,
}: {
  data: DashboardData;
  enquiryPage: number;
  investorPage: number;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [showSummary, setShowSummary] = useState(false);
  const [theme, setTheme] = useState<ThemeKey>("estate");

  useEffect(() => {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeKey | null;
    if (storedTheme === "estate" || storedTheme === "midnight" || storedTheme === "sand") {
      setTheme(storedTheme);
    }
  }, []);

  const applyTheme = (value: ThemeKey) => {
    setTheme(value);
    window.localStorage.setItem(THEME_STORAGE_KEY, value);
  };

  const themeClasses = {
    estate: {
      shell: "bg-[linear-gradient(180deg,#f7f3eb_0%,#ffffff_38%,#f3f7f4_100%)]",
      hero: "bg-[linear-gradient(180deg,hsl(var(--eco-dark))_0%,hsl(var(--eco-green))_100%)] text-primary-foreground",
      tabWrap: "border-border/60 bg-white/88",
      tabIdle: "text-foreground/68 hover:bg-[#f8f4ec] hover:text-foreground",
      summaryText: "text-primary-foreground/58",
      summaryTone: "border-white/10",
    },
    midnight: {
      shell: "bg-[linear-gradient(180deg,#020617_0%,#0f172a_38%,#111827_100%)] text-slate-100",
      hero: "bg-[linear-gradient(180deg,#020617_0%,#0f172a_100%)] text-slate-100",
      tabWrap: "border-slate-700/70 bg-slate-900/80",
      tabIdle: "text-slate-300 hover:bg-slate-800 hover:text-white",
      summaryText: "text-slate-300/70",
      summaryTone: "border-slate-700/70",
    },
    sand: {
      shell: "bg-[linear-gradient(180deg,#f6efe2_0%,#fffaf3_42%,#f2eadb_100%)]",
      hero: "bg-[linear-gradient(180deg,#7b5b2f_0%,#9a7440_100%)] text-[#fffaf1]",
      tabWrap: "border-[#d9ccb8] bg-[#fff9f0]",
      tabIdle: "text-foreground/68 hover:bg-[#f8f0e1] hover:text-foreground",
      summaryText: "text-[#fffaf1]/72",
      summaryTone: "border-white/12",
    },
  }[theme];

  const summaryCards = useMemo(
    () => [
      { label: "Total Leads", value: data.totals.leadTotal, tone: "bg-white/10" },
      { label: "Investor Leads", value: data.totals.investorTotal, tone: "bg-gold/15" },
      { label: "Enquiries", value: data.totals.enquiryTotal, tone: "bg-white/10" },
      { label: "Last 7 Days", value: data.totals.recentTotal, tone: "bg-emerald-200/10" },
    ],
    [data],
  );

  return (
    <main className={`min-h-screen transition-colors duration-300 ${themeClasses.shell}`}>
      <section className={`transition-colors duration-300 ${themeClasses.hero}`}>
        <div className="container mx-auto px-6 py-8 md:py-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-body text-xs uppercase tracking-[0.3em] text-gold">
                Secured Admin View
              </p>
              <h1 className="mt-3 font-display text-3xl md:text-5xl">
                Eco Leaf Lead Dashboard
              </h1>
              <p className="mt-3 max-w-2xl font-body text-sm leading-7 text-primary-foreground/72">
                Lead management, status tracking, and investor visibility from one
                cleaner control panel.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/8 p-1 md:flex">
                {[
                  { key: "estate", label: "Estate" },
                  { key: "midnight", label: "Midnight" },
                  { key: "sand", label: "Sand" },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => applyTheme(item.key as ThemeKey)}
                    className={`rounded-full px-3 py-2 font-body text-[0.58rem] uppercase tracking-[0.2em] transition ${
                      theme === item.key
                        ? "bg-white text-foreground"
                        : theme === "midnight"
                          ? "text-slate-300 hover:text-gold"
                          : "text-primary-foreground/72 hover:text-gold"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowSummary((current) => !current)}
                className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/10 px-4 py-3 font-body text-[0.62rem] uppercase tracking-[0.22em] text-primary-foreground transition hover:border-gold hover:text-gold"
              >
                {showSummary ? "Hide Summary" : "View Summary"}
              </button>
              <AdminLogoutButton />
            </div>
          </div>

          <div
            className={`mt-6 grid gap-4 overflow-hidden transition-all duration-300 ${
              showSummary ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
            } md:max-h-none md:opacity-100 xl:grid-cols-4`}
          >
            {summaryCards.map((card) => (
              <StatusCard
                key={card.label}
                label={card.label}
                value={card.value}
                tone={`${themeClasses.summaryTone} ${card.tone}`}
                textTone={themeClasses.summaryText}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-6 md:px-6 md:py-10">
        <div className="mb-4 flex items-center gap-2 md:hidden">
          {[
            { key: "estate", label: "Estate" },
            { key: "midnight", label: "Midnight" },
            { key: "sand", label: "Sand" },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => applyTheme(item.key as ThemeKey)}
                className={`rounded-full border px-3 py-2 font-body text-[0.58rem] uppercase tracking-[0.18em] transition ${
                theme === item.key
                  ? "border-gold bg-gold text-accent-foreground"
                  : theme === "midnight"
                    ? "border-slate-700/70 bg-slate-900/80 text-slate-300"
                    : "border-border/70 bg-white/80 text-foreground/70"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className={`mb-6 flex flex-wrap gap-2 rounded-[1.4rem] border p-2 shadow-[0_20px_60px_-48px_rgba(32,51,42,0.2)] transition-colors duration-300 ${themeClasses.tabWrap}`}>
          {[
            { key: "overview", label: "Overview" },
            { key: "investors", label: "Investors" },
            { key: "enquiries", label: "Enquiries" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as TabKey)}
              className={`inline-flex flex-1 items-center justify-center rounded-full px-4 py-3 font-body text-[0.68rem] uppercase tracking-[0.22em] transition sm:flex-none ${
                activeTab === tab.key
                  ? "bg-[linear-gradient(135deg,#f2b23b_0%,#e28300_100%)] text-accent-foreground"
                  : themeClasses.tabIdle
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className={activeTab === "overview" ? "space-y-6" : "hidden"}>
          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <ActivityChart monthlyActivity={data.monthlyActivity} theme={theme} />

            <div className="grid gap-6">
              <PieChart
                title="Status Overview"
                theme={theme}
                items={[
                  { label: "New", value: data.investorStatuses.new, color: "#94a3b8" },
                  { label: "Reviewed", value: data.investorStatuses.reviewed, color: "#f2b23b" },
                  { label: "Contacted", value: data.investorStatuses.contacted, color: "#18895b" },
                ]}
              />
              <PieChart
                title="Enquiry Status"
                theme={theme}
                items={[
                  { label: "New", value: data.enquiryStatuses.new, color: "#94a3b8" },
                  { label: "Reviewed", value: data.enquiryStatuses.reviewed, color: "#f2b23b" },
                  { label: "Contacted", value: data.enquiryStatuses.contacted, color: "#18895b" },
                ]}
              />
            </div>
          </div>

          <InterestGrid items={data.investorInterestMix} theme={theme} />
        </div>

        <div className={activeTab === "investors" ? "block" : "hidden"}>
          <AdminLeadTable
            title="Investor Leads"
            subtitle="Capital-ready conversations"
            leadType="investor"
            theme={theme}
            leads={data.investors}
            currentPage={investorPage}
            pageCount={data.investorPageCount}
            pageKey="investorPage"
            otherPageKey="enquiryPage"
            otherPage={enquiryPage}
          />
        </div>

        <div className={activeTab === "enquiries" ? "block" : "hidden"}>
          <AdminLeadTable
            title="Enquiries"
            subtitle="General site conversations"
            leadType="enquiry"
            theme={theme}
            leads={data.enquiries}
            currentPage={enquiryPage}
            pageCount={data.enquiryPageCount}
            pageKey="enquiryPage"
            otherPageKey="investorPage"
            otherPage={investorPage}
          />
        </div>
      </section>
    </main>
  );
}
