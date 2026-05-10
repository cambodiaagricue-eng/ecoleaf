"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import AdminLeadTable, { type AdminLeadRow } from "@/components/admin/AdminLeadTable";
import AdminLogoutButton from "@/components/admin/AdminLogoutButton";

// ─── Types ────────────────────────────────────────────────────────────────────

type StatusCounts = { new: number; reviewed: number; contacted: number };
type InterestMixItem = { _id: string; count: number };
type MonthlyActivityItem = { label: string; enquiries: number; investors: number; total: number };

type DashboardData = {
  totals: { enquiryTotal: number; investorTotal: number; leadTotal: number; recentTotal: number };
  enquiries: AdminLeadRow[];
  investors: AdminLeadRow[];
  enquiryPageCount: number;
  investorPageCount: number;
  investorInterestMix: InterestMixItem[];
  enquiryStatuses: StatusCounts;
  investorStatuses: StatusCounts;
  monthlyActivity: MonthlyActivityItem[];
};

type TabKey = "overview" | "investors" | "enquiries" | "payments" | "users";
type ThemeKey = "estate" | "midnight" | "sand";

// Payment types (fetched client-side)
type AdminPayment = {
  id: string; billNumber: string; amount: number; currencyCode: string;
  status: "creating" | "pending" | "paid" | "cancelled" | "failed";
  investorName?: string; investorEmail?: string; telegramNumber?: string;
  paymentUrl?: string; referenceNo?: string;
  createdAt?: string; paidAt?: string | null; cancelledAt?: string | null; failedAt?: string | null;
  failureReason?: string;
};
type StatusTotalItem = { _id: string; count: number; total: number };

// Registered investor types (fetched client-side)
type AdminInvestorUser = {
  id: string; name: string; email: string; telegramNumber: string;
  isPhoneVerified: boolean; registrationComplete: boolean;
  lastLoginAt?: string | null; createdAt?: string;
  paidTotal: number; pendingTotal: number; paymentCount: number;
};

const THEME_STORAGE_KEY = "eco-admin-theme";

const PAYMENT_STATUS_META: Record<AdminPayment["status"], { badge: string; dot: string }> = {
  creating:  { badge: "bg-amber-50 text-amber-700 border-amber-200",       dot: "bg-amber-400"   },
  pending:   { badge: "bg-sky-50 text-sky-700 border-sky-200",             dot: "bg-sky-400"     },
  paid:      { badge: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  cancelled: { badge: "bg-stone-100 text-stone-500 border-stone-200",      dot: "bg-stone-400"   },
  failed:    { badge: "bg-red-50 text-red-600 border-red-200",             dot: "bg-red-500"     },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtCurrency = (v: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);

const fmtDate = (v?: string | null) =>
  v ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(v)) : "—";

// ─── Shared small components ──────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="font-body text-xs uppercase tracking-[0.24em] text-gold">{children}</p>;
}

function PieChart({ title, items, theme }: {
  title: string;
  items: { label: string; value: number; color: string }[];
  theme: ThemeKey;
}) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const r = 46, circ = 2 * Math.PI * r;
  let offset = 0;
  const tc = {
    estate:   { shell: "border-border/60 bg-white/90",                                    stroke: "#ece7dc", item: "border-border/70 bg-[#fbfaf7]",  vt: "text-foreground",  mt: "text-muted-foreground" },
    midnight: { shell: "border-slate-700/70 bg-[linear-gradient(180deg,#0f172a,#111827)]",stroke: "#1f2937", item: "border-slate-700/70 bg-slate-900/70", vt: "text-slate-100", mt: "text-slate-400"      },
    sand:     { shell: "border-[#d9ccb8] bg-[linear-gradient(180deg,#fffaf1,#f7f0e3)]",   stroke: "#e6dccb", item: "border-[#dfd1bc] bg-[#fbf5ea]",   vt: "text-foreground",  mt: "text-muted-foreground" },
  }[theme];
  return (
    <div className={`rounded-[1.6rem] border p-4 shadow-[0_22px_70px_-52px_rgba(32,51,42,0.22)] md:p-6 ${tc.shell}`}>
      <SectionLabel>{title}</SectionLabel>
      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="relative mx-auto h-28 w-28 shrink-0 md:h-36 md:w-36">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
            <circle cx="70" cy="70" r={r} fill="none" stroke={tc.stroke} strokeWidth="16" />
            {items.map((item) => {
              const seg = (item.value / total) * circ;
              const da = `${seg} ${circ - seg}`;
              const doff = -offset; offset += seg;
              return <circle key={item.label} cx="70" cy="70" r={r} fill="none" stroke={item.color} strokeWidth="16" strokeDasharray={da} strokeDashoffset={doff} />;
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className={`font-display text-2xl md:text-3xl ${tc.vt}`}>{total}</p>
            <p className={`font-body text-[0.58rem] uppercase tracking-[0.18em] ${tc.mt}`}>total</p>
          </div>
        </div>
        <div className="flex-1 space-y-3">
          {items.map((item) => (
            <div key={item.label} className={`flex items-center justify-between rounded-[0.95rem] border px-3 py-2.5 ${tc.item}`}>
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className={`font-body text-sm ${tc.vt}`}>{item.label}</span>
              </div>
              <span className={`font-body text-sm font-semibold ${tc.vt}`}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ActivityChart({ monthlyActivity, theme }: { monthlyActivity: MonthlyActivityItem[]; theme: ThemeKey }) {
  const max = Math.max(...monthlyActivity.map((i) => i.total), 1);
  const tc = {
    estate:   { shell: "border-border/60 bg-white/90",                                      title: "text-foreground",  muted: "text-muted-foreground" },
    midnight: { shell: "border-slate-700/70 bg-[linear-gradient(180deg,#0f172a,#111827)]",  title: "text-slate-100",   muted: "text-slate-400"        },
    sand:     { shell: "border-[#d9ccb8] bg-[linear-gradient(180deg,#fffaf1,#f7f0e3)]",     title: "text-foreground",  muted: "text-muted-foreground" },
  }[theme];
  return (
    <div className={`rounded-[1.6rem] border p-4 shadow-[0_22px_70px_-52px_rgba(32,51,42,0.22)] md:p-6 ${tc.shell}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SectionLabel>Lead Activity</SectionLabel>
          <h2 className={`mt-2 font-display text-2xl md:text-3xl ${tc.title}`}>Monthly Inflow</h2>
        </div>
        <div className={`flex items-center gap-3 font-body text-[0.62rem] uppercase tracking-[0.18em] ${tc.muted}`}>
          <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-gold" />Investor</span>
          <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-eco-green" />Enquiry</span>
        </div>
      </div>
      <div className="mt-6 grid h-[180px] grid-cols-6 items-end gap-2 md:h-[240px] md:gap-4">
        {monthlyActivity.map((item) => (
          <div key={item.label} className="flex h-full flex-col justify-end gap-2 md:gap-3">
            <div className="flex h-full items-end justify-center gap-1.5 md:gap-2">
              <div className="w-full max-w-5 rounded-t-xl bg-gold/85 md:max-w-7 md:rounded-t-2xl" style={{ height: `${Math.max(8, (item.investors / max) * 100)}%` }} />
              <div className="w-full max-w-5 rounded-t-xl bg-eco-green md:max-w-7 md:rounded-t-2xl" style={{ height: `${Math.max(8, (item.enquiries / max) * 100)}%` }} />
            </div>
            <div className="text-center">
              <p className={`font-body text-[0.62rem] uppercase tracking-[0.16em] md:text-xs ${tc.title}`}>{item.label}</p>
              <p className={`mt-1 font-body text-[0.68rem] md:text-xs ${tc.muted}`}>{item.total}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function InterestGrid({ items, theme }: { items: InterestMixItem[]; theme: ThemeKey }) {
  const tc = {
    estate:   { shell: "border-border/60 bg-white/90",                                     card: "border-border/70 bg-[#fbfaf7]",       title: "text-foreground", muted: "text-muted-foreground" },
    midnight: { shell: "border-slate-700/70 bg-[linear-gradient(180deg,#0f172a,#111827)]", card: "border-slate-700/70 bg-slate-900/70", title: "text-slate-100",  muted: "text-slate-400"        },
    sand:     { shell: "border-[#d9ccb8] bg-[linear-gradient(180deg,#fffaf1,#f7f0e3)]",    card: "border-[#dfd1bc] bg-[#fbf5ea]",       title: "text-foreground", muted: "text-muted-foreground" },
  }[theme];
  return (
    <div className={`rounded-[1.6rem] border p-4 shadow-[0_22px_70px_-52px_rgba(32,51,42,0.22)] md:p-6 ${tc.shell}`}>
      <SectionLabel>Investor Mix</SectionLabel>
      <h2 className={`mt-2 font-display text-2xl md:text-3xl ${tc.title}`}>Demand Themes</h2>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {items.length ? items.map((item, i) => (
          <div key={item._id} className={`rounded-[1.1rem] border p-4 ${tc.card}`}>
            <div className={`h-2 rounded-full ${i % 2 === 0 ? "bg-gold" : "bg-eco-green"}`} />
            <p className={`mt-4 font-body text-sm ${tc.title}`}>{item._id || "Unspecified"}</p>
            <p className={`mt-2 font-display text-3xl ${tc.title}`}>{item.count}</p>
          </div>
        )) : (
          <p className={`font-body text-sm leading-7 ${tc.muted}`}>Data will appear once investor leads arrive.</p>
        )}
      </div>
    </div>
  );
}

// ─── Payments tab (client-fetched) ────────────────────────────────────────────

const PAYMENT_STATUSES = ["", "pending", "paid", "cancelled", "failed", "creating"] as const;

function AdminPaymentsTab({ theme }: { theme: ThemeKey }) {
  const [payments, setPayments]     = useState<AdminPayment[]>([]);
  const [statusTotals, setStatusTotals] = useState<StatusTotalItem[]>([]);
  const [total, setTotal]           = useState(0);
  const [page, setPage]             = useState(1);
  const [pageCount, setPageCount]   = useState(1);
  const [filter, setFilter]         = useState("");
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");

  const tc = {
    estate:   { shell: "border-border/60 bg-white/92",                                      th: "bg-[#f7f4ef]",   rowA: "bg-[#fbfaf7]", rowB: "bg-white",     title: "text-foreground", muted: "text-muted-foreground" },
    midnight: { shell: "border-slate-700/70 bg-[linear-gradient(180deg,#0f172a,#111827)]",  th: "bg-[#172033]",   rowA: "bg-[#0f172a]", rowB: "bg-[#111827]", title: "text-slate-100",  muted: "text-slate-400"        },
    sand:     { shell: "border-[#d8ccb7] bg-[linear-gradient(180deg,#fffaf1,#f7f0e3)]",     th: "bg-[#fbf6ee]",   rowA: "bg-[#fdf8f0]", rowB: "bg-white",     title: "text-foreground", muted: "text-muted-foreground" },
  }[theme];

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res  = await fetch(`/api/admin/payments?page=${page}&status=${filter}`);
      const data = (await res.json()) as { payments: AdminPayment[]; total: number; pageCount: number; statusTotals: StatusTotalItem[]; error?: string };
      if (!res.ok) { setError(data.error ?? "Unable to load."); return; }
      setPayments(data.payments); setTotal(data.total); setPageCount(data.pageCount); setStatusTotals(data.statusTotals);
    } catch { setError("Unable to load payments."); }
    finally  { setLoading(false); }
  }, [page, filter]);

  useEffect(() => { void load(); }, [load]);

  const paidSum    = statusTotals.find((s) => s._id === "paid")?.total    ?? 0;
  const pendingSum = statusTotals.find((s) => s._id === "pending")?.total ?? 0;
  const paidCount  = statusTotals.find((s) => s._id === "paid")?.count    ?? 0;

  return (
    <div className={`rounded-[2rem] border p-6 shadow-[0_26px_80px_-54px_rgba(32,51,42,0.24)] ${tc.shell}`}>
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionLabel>Payment Desk</SectionLabel>
          <h2 className={`mt-2 font-display text-3xl ${tc.title}`}>Investment Payments</h2>
        </div>
        <button type="button" onClick={() => void load()}
          className="flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-body text-xs uppercase tracking-[0.16em] transition hover:border-gold hover:text-gold">
          <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
            <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 1 1 .908-.416A6 6 0 1 1 8 2v1Z" clipRule="evenodd"/>
            <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466Z"/>
          </svg>
          Refresh
        </button>
      </div>

      {/* KPI strip */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Total Payments", value: String(total),             sub: "all time"         },
          { label: "Paid Capital",   value: fmtCurrency(paidSum),      sub: `${paidCount} paid` },
          { label: "Pending",        value: fmtCurrency(pendingSum),   sub: "awaiting payment"  },
        ].map((kpi) => (
          <div key={kpi.label} className={`rounded-2xl border p-4 ${theme === "midnight" ? "border-slate-700/70 bg-slate-900/50" : "border-border bg-[#f9f7f4]"}`}>
            <p className={`font-body text-[0.62rem] uppercase tracking-[0.2em] ${tc.muted}`}>{kpi.label}</p>
            <p className={`mt-2 font-body text-2xl font-semibold ${tc.title}`}>{kpi.value}</p>
            <p className={`mt-0.5 font-body text-xs ${tc.muted}`}>{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="mt-5 flex flex-wrap gap-2">
        {PAYMENT_STATUSES.map((s) => (
          <button key={s} type="button" onClick={() => { setFilter(s); setPage(1); }}
            className={`rounded-full border px-3.5 py-1.5 font-body text-[0.62rem] uppercase tracking-[0.14em] transition ${
              filter === s
                ? "border-gold bg-gold text-accent-foreground"
                : theme === "midnight" ? "border-slate-700 text-slate-300 hover:border-gold" : "border-border text-muted-foreground hover:border-gold"
            }`}>
            {s || "All"}
          </button>
        ))}
      </div>

      {error ? <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-600">{error}</p> : null}

      {/* Table */}
      <div className={`mt-5 overflow-hidden rounded-2xl border ${theme === "midnight" ? "border-slate-700/70" : "border-border"}`}>
        <div className={`grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 border-b px-5 py-3 ${tc.th} ${theme === "midnight" ? "border-slate-700/70" : "border-border"}`}>
          {["Investor", "Bill Number", "Amount", "Status", "Date"].map((h) => (
            <span key={h} className={`font-body text-[0.62rem] uppercase tracking-[0.18em] ${tc.muted}`}>{h}</span>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-gold" />
            <span className={`font-body text-sm ${tc.muted}`}>Loading payments...</span>
          </div>
        ) : payments.length > 0 ? (
          <div className={`divide-y ${theme === "midnight" ? "divide-slate-700/50" : "divide-border"}`}>
            {payments.map((payment, i) => {
              const meta = PAYMENT_STATUS_META[payment.status];
              return (
                <div key={payment.id} className={`grid grid-cols-[2fr_1fr_1fr_1fr_auto] items-center gap-4 px-5 py-4 ${i % 2 === 0 ? tc.rowB : tc.rowA}`}>
                  <div className="min-w-0">
                    <p className={`font-body text-sm font-semibold truncate ${tc.title}`}>{payment.investorName || "—"}</p>
                    <p className={`font-body text-xs truncate ${tc.muted}`}>{payment.investorEmail || payment.telegramNumber || "—"}</p>
                  </div>
                  <p className={`font-body text-xs font-mono ${tc.muted}`}>{payment.billNumber}</p>
                  <p className={`font-body text-sm font-semibold ${tc.title}`}>{fmtCurrency(payment.amount)}</p>
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-body text-[0.6rem] uppercase tracking-[0.1em] w-fit ${meta.badge}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                    {payment.status}
                  </span>
                  <p className={`font-body text-xs whitespace-nowrap ${tc.muted}`}>{fmtDate(payment.createdAt)}</p>
                </div>
              );
            })}
          </div>
        ) : (
          <p className={`py-12 text-center font-body text-sm ${tc.muted}`}>No payments found.</p>
        )}
      </div>

      {/* Pagination — always visible */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <p className={`font-body text-xs ${tc.muted}`}>
          {total === 0
            ? "No payments found"
            : `Page ${page} of ${pageCount} · ${total} payment${total !== 1 ? "s" : ""} total`}
        </p>
        {pageCount > 0 ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border font-body text-xs transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >‹</button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                className={`h-8 min-w-[2rem] rounded-full px-2 font-body text-xs font-semibold transition ${
                  n === page
                    ? "bg-gold text-accent-foreground shadow-sm"
                    : "border border-border text-muted-foreground hover:border-gold hover:text-gold"
                }`}
              >{n}</button>
            ))}
            <button
              type="button"
              disabled={page === pageCount}
              onClick={() => setPage((p) => p + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border font-body text-xs transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >›</button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ─── Registered Investors tab (client-fetched) ────────────────────────────────

function AdminUsersTab({ theme }: { theme: ThemeKey }) {
  const [users, setUsers]         = useState<AdminInvestorUser[]>([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");

  const tc = {
    estate:   { shell: "border-border/60 bg-white/92",                                     th: "bg-[#f7f4ef]",  rowA: "bg-[#fbfaf7]", rowB: "bg-white",     title: "text-foreground", muted: "text-muted-foreground" },
    midnight: { shell: "border-slate-700/70 bg-[linear-gradient(180deg,#0f172a,#111827)]", th: "bg-[#172033]",  rowA: "bg-[#0f172a]", rowB: "bg-[#111827]", title: "text-slate-100",  muted: "text-slate-400"        },
    sand:     { shell: "border-[#d8ccb7] bg-[linear-gradient(180deg,#fffaf1,#f7f0e3)]",    th: "bg-[#fbf6ee]",  rowA: "bg-[#fdf8f0]", rowB: "bg-white",     title: "text-foreground", muted: "text-muted-foreground" },
  }[theme];

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res  = await fetch(`/api/admin/investors?page=${page}`);
      const data = (await res.json()) as { investors: AdminInvestorUser[]; total: number; pageCount: number; error?: string };
      if (!res.ok) { setError(data.error ?? "Unable to load."); return; }
      setUsers(data.investors); setTotal(data.total); setPageCount(data.pageCount);
    } catch { setError("Unable to load investors."); }
    finally  { setLoading(false); }
  }, [page]);

  useEffect(() => { void load(); }, [load]);

  return (
    <div className={`rounded-[2rem] border p-6 shadow-[0_26px_80px_-54px_rgba(32,51,42,0.24)] ${tc.shell}`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionLabel>Registered Investors</SectionLabel>
          <h2 className={`mt-2 font-display text-3xl ${tc.title}`}>Investor Accounts</h2>
        </div>
        <p className={`font-body text-xs uppercase tracking-[0.2em] ${tc.muted}`}>{total} verified</p>
      </div>

      {error ? <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-600">{error}</p> : null}

      <div className={`mt-5 overflow-hidden rounded-2xl border ${theme === "midnight" ? "border-slate-700/70" : "border-border"}`}>
        <div className={`grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-4 border-b px-5 py-3 ${tc.th} ${theme === "midnight" ? "border-slate-700/70" : "border-border"}`}>
          {["Investor", "Contact", "Paid", "Pending", "Last Login"].map((h) => (
            <span key={h} className={`font-body text-[0.62rem] uppercase tracking-[0.18em] ${tc.muted}`}>{h}</span>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-gold" />
            <span className={`font-body text-sm ${tc.muted}`}>Loading investors...</span>
          </div>
        ) : users.length > 0 ? (
          <div className={`divide-y ${theme === "midnight" ? "divide-slate-700/50" : "divide-border"}`}>
            {users.map((user, i) => (
              <div key={user.id} className={`grid grid-cols-[2fr_1.5fr_1fr_1fr_1fr] items-center gap-4 px-5 py-4 ${i % 2 === 0 ? tc.rowB : tc.rowA}`}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`font-body text-sm font-semibold truncate ${tc.title}`}>{user.name || "—"}</p>
                    {user.isPhoneVerified ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-body text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-emerald-700">Verified</span>
                    ) : null}
                  </div>
                  <p className={`font-body text-xs truncate ${tc.muted}`}>{user.telegramNumber}</p>
                </div>
                <div className="min-w-0">
                  <p className={`font-body text-xs truncate ${tc.muted}`}>{user.email || "—"}</p>
                  <p className={`font-body text-xs ${tc.muted}`}>{user.paymentCount} payment{user.paymentCount !== 1 ? "s" : ""}</p>
                </div>
                <p className={`font-body text-sm font-semibold ${user.paidTotal > 0 ? "text-emerald-600" : tc.muted}`}>{fmtCurrency(user.paidTotal)}</p>
                <p className={`font-body text-sm ${user.pendingTotal > 0 ? "text-sky-600" : tc.muted}`}>{fmtCurrency(user.pendingTotal)}</p>
                <p className={`font-body text-xs ${tc.muted}`}>{fmtDate(user.lastLoginAt)}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className={`py-12 text-center font-body text-sm ${tc.muted}`}>No registered investors yet.</p>
        )}
      </div>

      {pageCount > 1 ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className={`font-body text-xs ${tc.muted}`}>Page {page} of {pageCount}</p>
          <div className="flex gap-1.5">
            <button type="button" disabled={page === 1} onClick={() => setPage((p) => p - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-xs transition hover:border-gold hover:text-gold disabled:opacity-40">‹</button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" onClick={() => setPage(n)}
                className={`h-8 min-w-[2rem] rounded-full px-2 font-body text-xs font-semibold transition ${
                  n === page ? "bg-gold text-accent-foreground" : "border border-border text-muted-foreground hover:border-gold"
                }`}>{n}</button>
            ))}
            <button type="button" disabled={page === pageCount} onClick={() => setPage((p) => p + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-xs transition hover:border-gold hover:text-gold disabled:opacity-40">›</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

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
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeKey | null;
    if (stored === "estate" || stored === "midnight" || stored === "sand") setTheme(stored);
  }, []);

  const applyTheme = (v: ThemeKey) => { setTheme(v); window.localStorage.setItem(THEME_STORAGE_KEY, v); };

  const tc = {
    estate:   { shell: "bg-[linear-gradient(180deg,#f7f3eb,#ffffff_38%,#f3f7f4)]",     hero: "bg-[linear-gradient(180deg,hsl(var(--eco-dark)),hsl(var(--eco-green)))] text-primary-foreground", tabWrap: "border-border/60 bg-white/88",   tabIdle: "text-foreground/68 hover:bg-[#f8f4ec] hover:text-foreground", st: "text-primary-foreground/58", sb: "border-white/10" },
    midnight: { shell: "bg-[linear-gradient(180deg,#020617,#0f172a_38%,#111827)]",      hero: "bg-[linear-gradient(180deg,#020617,#0f172a)] text-slate-100",                                     tabWrap: "border-slate-700/70 bg-slate-900/80",tabIdle: "text-slate-300 hover:bg-slate-800 hover:text-white",          st: "text-slate-300/70",              sb: "border-slate-700/70" },
    sand:     { shell: "bg-[linear-gradient(180deg,#f6efe2,#fffaf3_42%,#f2eadb)]",      hero: "bg-[linear-gradient(180deg,#7b5b2f,#9a7440)] text-[#fffaf1]",                                      tabWrap: "border-[#d9ccb8] bg-[#fff9f0]",  tabIdle: "text-foreground/68 hover:bg-[#f8f0e1] hover:text-foreground", st: "text-[#fffaf1]/72",              sb: "border-white/12" },
  }[theme];

  const summaryCards = useMemo(() => [
    { label: "Total Leads",     value: data.totals.leadTotal,     tone: "bg-white/10"       },
    { label: "Investor Leads",  value: data.totals.investorTotal, tone: "bg-gold/15"         },
    { label: "Enquiries",       value: data.totals.enquiryTotal,  tone: "bg-white/10"       },
    { label: "Last 7 Days",     value: data.totals.recentTotal,   tone: "bg-emerald-200/10" },
  ], [data]);

  const TABS: { key: TabKey; label: string }[] = [
    { key: "overview",  label: "Overview"   },
    { key: "payments",  label: "Payments"   },
    { key: "users",     label: "Investors"  },
    { key: "investors", label: "Leads"      },
    { key: "enquiries", label: "Enquiries"  },
  ];

  const THEMES: { key: ThemeKey; label: string }[] = [
    { key: "estate",   label: "Estate"   },
    { key: "midnight", label: "Midnight" },
    { key: "sand",     label: "Sand"     },
  ];

  return (
    <main className={`min-h-screen transition-colors duration-300 ${tc.shell}`}>
      {/* Hero */}
      <section className={`transition-colors duration-300 ${tc.hero}`}>
        <div className="container mx-auto px-6 py-8 md:py-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-body text-xs uppercase tracking-[0.3em] text-gold">Secured Admin View</p>
              <h1 className="mt-3 font-display text-3xl md:text-5xl">Eco Leaf Dashboard</h1>
              <p className="mt-3 max-w-2xl font-body text-sm leading-7 text-primary-foreground/72">
                Leads, investor accounts, payments, and pipeline analytics from one command centre.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/8 p-1 md:flex">
                {THEMES.map((t) => (
                  <button key={t.key} type="button" onClick={() => applyTheme(t.key)}
                    className={`rounded-full px-3 py-2 font-body text-[0.58rem] uppercase tracking-[0.2em] transition ${
                      theme === t.key ? "bg-white text-foreground" : "text-primary-foreground/72 hover:text-gold"
                    }`}>{t.label}</button>
                ))}
              </div>
              <button type="button" onClick={() => setShowSummary((v) => !v)}
                className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/10 px-4 py-3 font-body text-[0.62rem] uppercase tracking-[0.22em] text-primary-foreground transition hover:border-gold hover:text-gold">
                {showSummary ? "Hide" : "Summary"}
              </button>
              <AdminLogoutButton />
            </div>
          </div>

          <div className={`mt-6 grid gap-4 overflow-hidden transition-all duration-300 ${showSummary ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"} md:max-h-none md:opacity-100 xl:grid-cols-4`}>
            {summaryCards.map((card) => (
              <div key={card.label} className={`rounded-[1.4rem] border ${tc.sb} ${card.tone} p-4 md:p-5 backdrop-blur-sm`}>
                <p className={`font-body text-[0.62rem] uppercase tracking-[0.24em] ${tc.st}`}>{card.label}</p>
                <p className={`mt-3 font-display text-3xl md:text-4xl ${tc.st}`}>{card.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="container mx-auto px-4 py-6 md:px-6 md:py-10">
        {/* Mobile theme switcher */}
        <div className="mb-4 flex items-center gap-2 md:hidden">
          {THEMES.map((t) => (
            <button key={t.key} type="button" onClick={() => applyTheme(t.key)}
              className={`rounded-full border px-3 py-2 font-body text-[0.58rem] uppercase tracking-[0.18em] transition ${
                theme === t.key ? "border-gold bg-gold text-accent-foreground" : theme === "midnight" ? "border-slate-700/70 bg-slate-900/80 text-slate-300" : "border-border/70 bg-white/80 text-foreground/70"
              }`}>{t.label}</button>
          ))}
        </div>

        {/* Tab bar */}
        <div className={`mb-6 flex flex-wrap gap-2 rounded-[1.4rem] border p-2 shadow-[0_20px_60px_-48px_rgba(32,51,42,0.2)] transition-colors duration-300 ${tc.tabWrap}`}>
          {TABS.map((tab) => (
            <button key={tab.key} type="button" onClick={() => setActiveTab(tab.key)}
              className={`inline-flex flex-1 items-center justify-center rounded-full px-4 py-3 font-body text-[0.68rem] uppercase tracking-[0.22em] transition sm:flex-none ${
                activeTab === tab.key
                  ? "bg-[linear-gradient(135deg,#f2b23b_0%,#e28300_100%)] text-accent-foreground"
                  : tc.tabIdle
              }`}>{tab.label}</button>
          ))}
        </div>

        {/* Overview */}
        <div className={activeTab === "overview" ? "space-y-6" : "hidden"}>
          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <ActivityChart monthlyActivity={data.monthlyActivity} theme={theme} />
            <div className="grid gap-6">
              <PieChart title="Investor Lead Status" theme={theme} items={[
                { label: "New",       value: data.investorStatuses.new,       color: "#94a3b8" },
                { label: "Reviewed",  value: data.investorStatuses.reviewed,  color: "#f2b23b" },
                { label: "Contacted", value: data.investorStatuses.contacted, color: "#18895b" },
              ]} />
              <PieChart title="Enquiry Status" theme={theme} items={[
                { label: "New",       value: data.enquiryStatuses.new,       color: "#94a3b8" },
                { label: "Reviewed",  value: data.enquiryStatuses.reviewed,  color: "#f2b23b" },
                { label: "Contacted", value: data.enquiryStatuses.contacted, color: "#18895b" },
              ]} />
            </div>
          </div>
          <InterestGrid items={data.investorInterestMix} theme={theme} />
        </div>

        {/* Payments */}
        <div className={activeTab === "payments" ? "block" : "hidden"}>
          <AdminPaymentsTab theme={theme} />
        </div>

        {/* Registered investor users */}
        <div className={activeTab === "users" ? "block" : "hidden"}>
          <AdminUsersTab theme={theme} />
        </div>

        {/* Investor leads */}
        <div className={activeTab === "investors" ? "block" : "hidden"}>
          <AdminLeadTable
            title="Investor Leads" subtitle="Capital-ready conversations"
            leadType="investor" theme={theme} leads={data.investors}
            currentPage={investorPage} pageCount={data.investorPageCount}
            pageKey="investorPage" otherPageKey="enquiryPage" otherPage={enquiryPage}
          />
        </div>

        {/* Enquiries */}
        <div className={activeTab === "enquiries" ? "block" : "hidden"}>
          <AdminLeadTable
            title="Enquiries" subtitle="General site conversations"
            leadType="enquiry" theme={theme} leads={data.enquiries}
            currentPage={enquiryPage} pageCount={data.enquiryPageCount}
            pageKey="enquiryPage" otherPageKey="investorPage" otherPage={investorPage}
          />
        </div>
      </section>
    </main>
  );
}
