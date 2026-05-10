"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useLanguage } from "@/components/LanguageProvider";

// ─── Types ───────────────────────────────────────────────────────────────────

type CopyItem = { title: string; description: string };

type Payment = {
  id: string;
  billNumber: string;
  amount: number;
  currencyCode: string;
  status: "creating" | "pending" | "paid" | "cancelled" | "failed";
  paymentUrl?: string;
  referenceNo?: string;
  providerStatusCode?: string;
  createdAt?: string;
  paidAt?: string | null;
  cancelledAt?: string | null;
};

type Page = "overview" | "payments" | "market" | "documents";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const formatDate = (iso?: string | null) => {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
};

const STATUS_META: Record<
  Payment["status"],
  { label: string; badge: string; dot: string }
> = {
  creating: {
    label: "Creating",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-400",
  },
  pending: {
    label: "Pending",
    badge: "bg-sky-50 text-sky-700 border-sky-200",
    dot: "bg-sky-400",
  },
  paid: {
    label: "Paid",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-stone-100 text-stone-500 border-stone-200",
    dot: "bg-stone-400",
  },
  failed: {
    label: "Failed",
    badge: "bg-red-50 text-red-600 border-red-200",
    dot: "bg-red-500",
  },
};

const PAYMENTS_PER_PAGE = 6;

const NAV_TABS: { id: Page; label: string; icon: React.ReactNode }[] = [
  {
    id: "overview",
    label: "Overview",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-4 w-4"
        aria-hidden
      >
        <path d="M2 10a8 8 0 1 1 16 0 8 8 0 0 1-16 0Zm8-3a1 1 0 0 0-1 1v2H7a1 1 0 1 0 0 2h2v2a1 1 0 1 0 2 0v-2h2a1 1 0 1 0 0-2h-2V8a1 1 0 0 0-1-1Z" />
      </svg>
    ),
  },
  {
    id: "payments",
    label: "Payments",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-4 w-4"
        aria-hidden
      >
        <path
          fillRule="evenodd"
          d="M1 4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2H1V4Zm0 4h18v8a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8Zm5 3a1 1 0 0 0 0 2h4a1 1 0 1 0 0-2H6Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    id: "market",
    label: "Market",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-4 w-4"
        aria-hidden
      >
        <path
          fillRule="evenodd"
          d="M12 2a1 1 0 0 1 .894.553l2.447 4.894A1 1 0 0 1 14.447 9H5.553a1 1 0 0 1-.894-1.553L7.106 2.553A1 1 0 0 1 8 2h4Zm-7 9a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1H5Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    id: "documents",
    label: "Documents",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-4 w-4"
        aria-hidden
      >
        <path
          fillRule="evenodd"
          d="M4 2a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.414A2 2 0 0 0 17.414 6L14 2.586A2 2 0 0 0 12.586 2H4Zm2 5a1 1 0 0 1 1-1h6a1 1 0 1 1 0 2H7a1 1 0 0 1-1-1Zm0 3a1 1 0 0 1 1-1h6a1 1 0 1 1 0 2H7a1 1 0 0 1-1-1Zm0 3a1 1 0 0 1 1-1h4a1 1 0 1 1 0 2H7a1 1 0 0 1-1-1Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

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
      <p
        className={`mt-2.5 font-body text-2xl font-semibold ${accent ? "text-gold" : "text-white"}`}
      >
        {value}
      </p>
      {sub ? (
        <p className="mt-1 font-body text-xs text-white/40">{sub}</p>
      ) : null}
    </div>
  );
}

function SectionBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-body text-[0.62rem] uppercase tracking-[0.28em] text-gold">
      {children}
    </span>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-1.5 font-display text-3xl text-foreground">{children}</h2>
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

// ─── Page Sections ────────────────────────────────────────────────────────────

function OverviewPage({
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
  const INFO_PER_PAGE = 6;
  const infoPageCount = Math.ceil(allInfo.length / INFO_PER_PAGE);
  const visibleInfo = allInfo.slice(
    (infoPage - 1) * INFO_PER_PAGE,
    infoPage * INFO_PER_PAGE,
  );

  return (
    <div className="space-y-8">
      {/* Hero welcome card */}
      <div className="overflow-hidden rounded-[1.8rem] bg-[linear-gradient(135deg,#173f2b_0%,#0d241a_100%)] p-7 text-primary-foreground shadow-[0_30px_80px_-40px_rgba(16,45,31,0.5)] md:p-9">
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
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              className="h-3.5 w-3.5"
              aria-hidden
            >
              <path d="M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1Zm-.75 3.5v4.19L5.47 6.91a.75.75 0 0 0-1.06 1.06l3 3a.75.75 0 0 0 1.06 0l3-3a.75.75 0 1 0-1.06-1.06L8.75 8.69V4.5a.75.75 0 0 0-1.5 0Z" />
            </svg>
            {t("View Prospectus")}
          </a>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          <StatCard
            label={t("Paid Capital")}
            value={formatCurrency(paidTotal)}
            sub={t("Confirmed")}
          />
          <StatCard
            label={t("Pending")}
            value={formatCurrency(pendingTotal)}
            sub={t("Awaiting payment")}
          />
          <StatCard
            label={t("Target IRR")}
            value="14.8%"
            sub={t("Projected")}
            accent
          />
          <StatCard
            label={t("Capital Growth")}
            value="+18.4%"
            sub={t("Q1–Q4 index")}
            accent
          />
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            title: t("Zero Capital Gains Tax"),
            sub: t("Extended to 2027"),
            icon: "0%",
          },
          {
            title: t("Annual Property Tax"),
            sub: t("0.1% of assessed value"),
            icon: "0.1%",
          },
          {
            title: t("Foreign Ownership"),
            sub: t("100% via strata title"),
            icon: "100%",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="flex items-center gap-4 rounded-2xl border border-border bg-white p-5 shadow-[0_8px_30px_-16px_rgba(32,51,42,0.12)]"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#173f2b,#0d241a)] font-body text-xs font-bold text-gold">
              {item.icon}
            </div>
            <div>
              <p className="font-body text-sm font-semibold text-foreground">
                {item.title}
              </p>
              <p className="mt-0.5 font-body text-xs text-muted-foreground">
                {item.sub}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Info cards with pagination */}
      <div>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <SectionBadge>{t("Investor Intelligence")}</SectionBadge>
            <SectionHeading>{t("Market Highlights")}</SectionHeading>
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
        <Pagination
          page={infoPage}
          pageCount={infoPageCount}
          onPage={setInfoPage}
        />
      </div>
    </div>
  );
}

function PaymentsPage({
  payments,
  loadingPayments,
  error,
  actionMessage,
  onRefresh,
  onRefreshPayment,
  onCancelPayment,
  amount,
  setAmount,
  startingPayment,
  onOpenConfirm,
}: {
  payments: Payment[];
  loadingPayments: boolean;
  error: string;
  actionMessage: string;
  onRefresh: () => void;
  onRefreshPayment: (id: string) => void;
  onCancelPayment: (id: string) => void;
  amount: string;
  setAmount: (v: string) => void;
  startingPayment: boolean;
  onOpenConfirm: () => void;
}) {
  const { t } = useLanguage();
  const [paymentsPage, setPaymentsPage] = useState(1);

  // Reset to page 1 whenever the payments list changes (e.g. after refresh)
  useEffect(() => {
    setPaymentsPage(1);
  }, [payments.length]);

  const activePayment = payments.find((p) =>
    ["creating", "pending"].includes(p.status),
  );
  const pageCount = Math.ceil(payments.length / PAYMENTS_PER_PAGE);
  const rangeStart = payments.length === 0 ? 0 : (paymentsPage - 1) * PAYMENTS_PER_PAGE + 1;
  const rangeEnd = Math.min(paymentsPage * PAYMENTS_PER_PAGE, payments.length);
  const visiblePayments = payments.slice(
    (paymentsPage - 1) * PAYMENTS_PER_PAGE,
    paymentsPage * PAYMENTS_PER_PAGE,
  );

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      {/* Payments table */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionBadge>{t("Payment Desk")}</SectionBadge>
            <SectionHeading>{t("Investment Payments")}</SectionHeading>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-body text-xs uppercase tracking-[0.16em] transition hover:border-gold hover:text-gold"
          >
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              className="h-3.5 w-3.5"
              aria-hidden
            >
              <path
                fillRule="evenodd"
                d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 1 1 .908-.416A6 6 0 1 1 8 2v1Z"
                clipRule="evenodd"
              />
              <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466Z" />
            </svg>
            {t("Refresh")}
          </button>
        </div>

        {actionMessage ? (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-body text-sm text-emerald-700">
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              className="h-4 w-4 shrink-0"
              aria-hidden
            >
              <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14Zm3.354-9.354a.5.5 0 0 0-.708-.708L7 8.586 5.354 6.94a.5.5 0 1 0-.708.708l2 2a.5.5 0 0 0 .708 0l4-4Z" />
            </svg>
            {actionMessage}
          </div>
        ) : null}
        {error ? (
          <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700">
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              className="h-4 w-4 shrink-0"
              aria-hidden
            >
              <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14ZM8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4Zm.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" />
            </svg>
            {error}
          </div>
        ) : null}

        <div className="overflow-hidden rounded-2xl border border-border">
          {/* Table header */}
          <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-border bg-[#f9f7f4] px-5 py-3">
            <span className="font-body text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
              {t("Reference")}
            </span>
            <span className="font-body text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
              {t("Amount")}
            </span>
            <span className="font-body text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
              {t("Actions")}
            </span>
          </div>

          {loadingPayments ? (
            <div className="flex items-center justify-center gap-3 py-12">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-gold" />
              <span className="font-body text-sm text-muted-foreground">
                {t("Loading payments...")}
              </span>
            </div>
          ) : visiblePayments.length > 0 ? (
            <div className="divide-y divide-border">
              {visiblePayments.map((payment) => {
                const meta = STATUS_META[payment.status];
                return (
                  <div
                    key={payment.id}
                    className="grid grid-cols-[1fr_auto_auto] items-center gap-4 px-5 py-4 transition-colors hover:bg-[#fafaf8]"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-body text-sm font-semibold text-foreground">
                          {payment.billNumber}
                        </span>
                        <span
                          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-body text-[0.62rem] uppercase tracking-[0.12em] ${meta.badge}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${meta.dot}`}
                          />
                          {meta.label}
                        </span>
                      </div>
                      {payment.createdAt ? (
                        <p className="mt-0.5 font-body text-xs text-muted-foreground">
                          {formatDate(payment.createdAt)}
                        </p>
                      ) : null}
                      {payment.paidAt ? (
                        <p className="mt-0.5 font-body text-xs text-emerald-600">
                          {t("Paid")} {formatDate(payment.paidAt)}
                        </p>
                      ) : null}
                    </div>

                    <p className="font-body text-base font-semibold text-foreground">
                      {formatCurrency(payment.amount)}
                    </p>

                    <div className="flex items-center gap-2">
                      {payment.paymentUrl && payment.status === "pending" ? (
                        <a
                          href={payment.paymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full bg-eco-green px-3.5 py-2 font-body text-[0.62rem] uppercase tracking-[0.14em] text-white transition hover:bg-eco-dark"
                        >
                          {t("Pay")}
                        </a>
                      ) : null}
                      {payment.status === "pending" ? (
                        <button
                          type="button"
                          onClick={() => onRefreshPayment(payment.id)}
                          className="rounded-full border border-border px-3.5 py-2 font-body text-[0.62rem] uppercase tracking-[0.14em] transition hover:border-gold hover:text-gold"
                        >
                          {t("Verify")}
                        </button>
                      ) : null}
                      {["creating", "pending"].includes(payment.status) ? (
                        <button
                          type="button"
                          onClick={() => onCancelPayment(payment.id)}
                          className="rounded-full border border-red-200 px-3.5 py-2 font-body text-[0.62rem] uppercase tracking-[0.14em] text-red-600 transition hover:bg-red-50"
                        >
                          {t("Cancel")}
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-5 w-5 text-muted-foreground"
                  aria-hidden
                >
                  <path
                    fillRule="evenodd"
                    d="M1 4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2H1V4Zm0 4h18v8a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8Z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <p className="font-body text-sm text-muted-foreground">
                {t("No payments yet. Start your first investment when ready.")}
              </p>
            </div>
          )}
        </div>

        {/* Pagination footer — always shown when there are any payments */}
        {payments.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-body text-xs text-muted-foreground">
              {t("Showing")} {rangeStart}–{rangeEnd} {t("of")} {payments.length} {t("payment(s)")}
            </p>
            <Pagination
              page={paymentsPage}
              pageCount={pageCount}
              onPage={setPaymentsPage}
            />
          </div>
        ) : null}
      </div>

      {/* Create payment card */}
      <div className="h-fit rounded-2xl border border-border bg-white p-6 shadow-[0_20px_60px_-40px_rgba(32,51,42,0.2)]">
        <SectionBadge>{t("New Investment")}</SectionBadge>
        <SectionHeading>{t("Create Payment")}</SectionHeading>
        <p className="mt-3 font-body text-sm leading-7 text-muted-foreground">
          {t(
            "Enter your intended commitment. A hosted PPCBank payment link will open in a new tab.",
          )}
        </p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.16em] text-muted-foreground">
              {t("Investment Amount")}
            </label>
            <div className="flex overflow-hidden rounded-xl border border-border bg-white transition-colors focus-within:border-gold">
              <span className="flex items-center border-r border-border px-4 font-body text-sm font-semibold text-muted-foreground">
                USD
              </span>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                type="number"
                min="1000"
                step="100"
                className="w-full px-4 py-3.5 font-body text-sm text-foreground outline-none"
                aria-label="Investment amount in USD"
              />
            </div>
            <p className="mt-1.5 font-body text-xs text-muted-foreground">
              {t("Minimum investment: $1,000")}
            </p>
          </div>

          {/* Quick amount suggestions */}
          <div className="flex flex-wrap gap-2">
            {["5000", "10000", "25000", "50000"].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(preset)}
                className={`rounded-full border px-3 py-1.5 font-body text-xs transition ${
                  amount === preset
                    ? "border-gold bg-gold/10 text-foreground"
                    : "border-border text-muted-foreground hover:border-gold hover:text-foreground"
                }`}
              >
                {formatCurrency(Number(preset))}
              </button>
            ))}
          </div>

          {activePayment ? (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 font-body text-xs text-amber-800">
              <svg
                viewBox="0 0 16 16"
                fill="currentColor"
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
                aria-hidden
              >
                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14ZM8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4Zm.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" />
              </svg>
              {t(
                "You have an active payment. Cancel it or complete it before starting another.",
              )}
            </div>
          ) : null}

          <button
            type="button"
            disabled={startingPayment}
            onClick={onOpenConfirm}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#f2b23b_0%,#e28300_100%)] px-6 py-3.5 font-body text-xs uppercase tracking-[0.2em] text-accent-foreground transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {startingPayment ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                {t("Creating Link...")}
              </>
            ) : (
              t("Start Investment")
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function MarketPage() {
  const { t } = useLanguage();

  const chartBars = [
    { label: "Q1", value: 36, year: "2026" },
    { label: "Q2", value: 54, year: "2026" },
    { label: "Q3", value: 68, year: "2026" },
    { label: "Q4", value: 82, year: "2026" },
    { label: "Q1", value: 96, year: "2027" },
  ];

  const metrics = [
    {
      label: t("Capital Growth Index"),
      value: "+18.4%",
      period: t("Q1–Q4 2026"),
      color: "text-emerald-600",
    },
    {
      label: t("Gross Rental Yield"),
      value: "7–9%",
      period: t("Annual average"),
      color: "text-sky-600",
    },
    {
      label: t("Target IRR"),
      value: "14.8%",
      period: t("Projected"),
      color: "text-gold",
    },
    {
      label: t("Zero CGT Until"),
      value: "2027",
      period: t("Confirmed extension"),
      color: "text-foreground",
    },
  ];

  const comparisons = [
    {
      market: "Phnom Penh",
      price: "$1,800/sqm",
      yield: "7–9%",
      cgt: "0%",
      tag: "Eco Leaf",
      highlight: true,
    },
    {
      market: "Dubai",
      price: "$4,200/sqm",
      yield: "5–7%",
      cgt: "0%",
      tag: null,
      highlight: false,
    },
    {
      market: "Bangkok",
      price: "$3,100/sqm",
      yield: "4–6%",
      cgt: "3.3%",
      tag: null,
      highlight: false,
    },
    {
      market: "Ho Chi Minh",
      price: "$2,500/sqm",
      yield: "4–5%",
      cgt: "2%",
      tag: null,
      highlight: false,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <SectionBadge>{t("Market Intelligence")}</SectionBadge>
        <SectionHeading>{t("Cambodia Capital Growth Index")}</SectionHeading>
      </div>

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-2xl border border-border bg-white p-5 shadow-[0_8px_24px_-16px_rgba(32,51,42,0.1)]"
          >
            <p className="font-body text-xs uppercase tracking-[0.16em] text-muted-foreground">
              {m.label}
            </p>
            <p
              className={`mt-2 font-body text-3xl font-semibold ${m.color}`}
            >
              {m.value}
            </p>
            <p className="mt-1 font-body text-xs text-muted-foreground">
              {m.period}
            </p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="rounded-2xl border border-border bg-white p-6 shadow-[0_8px_24px_-16px_rgba(32,51,42,0.1)]">
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="font-body text-sm font-semibold text-foreground">
            {t("Growth Trajectory")}
          </p>
          <span className="rounded-full bg-emerald-50 px-3 py-1 font-body text-xs font-semibold text-emerald-700">
            +18.4% {t("YTD")}
          </span>
        </div>
        <div className="flex h-52 items-end gap-3 border-b border-border/60 pb-4">
          {chartBars.map((bar, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <span className="font-body text-[0.6rem] font-semibold text-muted-foreground">
                {bar.value}%
              </span>
              <div className="relative w-full overflow-hidden rounded-t-xl">
                <div
                  className="w-full rounded-t-xl bg-[linear-gradient(180deg,#e9a52b_0%,#1c6a46_100%)] transition-all duration-700"
                  style={{ height: `${(bar.value / 100) * 180}px` }}
                />
              </div>
              <div className="text-center">
                <span className="block font-body text-xs font-semibold text-foreground">
                  {bar.label}
                </span>
                <span className="font-body text-[0.58rem] text-muted-foreground">
                  {bar.year}
                </span>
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
          <SectionBadge>{t("Regional Comparison")}</SectionBadge>
          <SectionHeading>{t("Cambodia vs. Peer Markets")}</SectionHeading>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border">
          <div className="grid grid-cols-[1.5fr_1fr_1fr_1fr] gap-4 border-b border-border bg-[#f9f7f4] px-5 py-3">
            {[t("Market"), t("Price / sqm"), t("Gross Yield"), t("Cap Gains Tax")].map(
              (h) => (
                <span
                  key={h}
                  className="font-body text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground"
                >
                  {h}
                </span>
              ),
            )}
          </div>
          <div className="divide-y divide-border">
            {comparisons.map((row) => (
              <div
                key={row.market}
                className={`grid grid-cols-[1.5fr_1fr_1fr_1fr] items-center gap-4 px-5 py-4 ${row.highlight ? "bg-eco-green/5" : "hover:bg-[#fafaf8]"}`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`font-body text-sm font-semibold ${row.highlight ? "text-eco-green" : "text-foreground"}`}
                  >
                    {row.market}
                  </span>
                  {row.tag ? (
                    <span className="rounded-full bg-gold/15 px-2 py-0.5 font-body text-[0.58rem] font-semibold uppercase tracking-[0.1em] text-[#c97800]">
                      {row.tag}
                    </span>
                  ) : null}
                </div>
                <span className="font-body text-sm text-foreground">
                  {row.price}
                </span>
                <span
                  className={`font-body text-sm font-semibold ${row.highlight ? "text-emerald-600" : "text-foreground"}`}
                >
                  {row.yield}
                </span>
                <span
                  className={`font-body text-sm ${row.cgt === "0%" ? "text-emerald-600 font-semibold" : "text-foreground"}`}
                >
                  {row.cgt}
                </span>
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

function DocumentsPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <div>
        <SectionBadge>{t("Secure Documents")}</SectionBadge>
        <SectionHeading>{t("Investor Library")}</SectionHeading>
        <p className="mt-3 font-body text-sm leading-7 text-muted-foreground">
          {t(
            "All documents are confidential and for verified investor use only. Do not distribute without authorization.",
          )}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {/* PDF — View only (opens in browser) */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-white p-6 shadow-[0_8px_24px_-16px_rgba(32,51,42,0.1)]">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#173f2b,#0d241a)] font-body text-xs font-bold text-gold">
              PDF
            </div>
            <div>
              <p className="font-body text-sm font-semibold text-foreground">
                {t("2026 Investor Update Prospectus")}
              </p>
              <p className="mt-0.5 font-body text-xs text-muted-foreground">4.2 MB</p>
              <p className="mt-2 font-body text-xs leading-6 text-muted-foreground">
                {t("Full investor prospectus including market analysis, financials, and development timeline.")}
              </p>
            </div>
          </div>
          <div>
            <a
              href="/api/investor-pdf?view=1"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full bg-eco-green px-4 py-2 font-body text-xs uppercase tracking-[0.14em] text-white transition hover:bg-eco-dark"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" />
                <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8Zm8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
              </svg>
              {t("View Prospectus")}
            </a>
          </div>
        </div>

        {/* PPT — Download only */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-border bg-white p-6 shadow-[0_8px_24px_-16px_rgba(32,51,42,0.1)]">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#173f2b,#0d241a)] font-body text-xs font-bold text-gold">
              PPT
            </div>
            <div>
              <p className="font-body text-sm font-semibold text-foreground">
                {t("Investment Deck (PowerPoint)")}
              </p>
              <p className="mt-0.5 font-body text-xs text-muted-foreground">12.8 MB</p>
              <p className="mt-2 font-body text-xs leading-6 text-muted-foreground">
                {t("Visual presentation deck for internal review and partner briefings.")}
              </p>
            </div>
          </div>
          <div>
            <a
              href="/api/investor-ppt"
              className="flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#f2b23b_0%,#e28300_100%)] px-4 py-2 font-body text-xs uppercase tracking-[0.14em] text-accent-foreground transition hover:scale-[1.01]"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z" />
                <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z" />
              </svg>
              {t("Download Deck")}
            </a>
          </div>
        </div>
      </div>

      {/* Confidentiality notice */}
      <div className="flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          className="mt-0.5 h-5 w-5 shrink-0 text-amber-500"
          aria-hidden
        >
          <path
            fillRule="evenodd"
            d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z"
            clipRule="evenodd"
          />
        </svg>
        <div>
          <p className="font-body text-sm font-semibold text-amber-800">
            {t("Confidentiality Notice")}
          </p>
          <p className="mt-1 font-body text-xs leading-6 text-amber-700">
            {t(
              "These materials are provided exclusively to verified Eco Leaf investors. Unauthorized distribution, reproduction, or disclosure is strictly prohibited and may result in legal action.",
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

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
  const [activePage, setActivePage] = useState<Page>("overview");
  const [amount, setAmount] = useState("25000");
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(true);
  const [startingPayment, setStartingPayment] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [error, setError] = useState("");

  const paidTotal = useMemo(
    () =>
      payments
        .filter((p) => p.status === "paid")
        .reduce((sum, p) => sum + p.amount, 0),
    [payments],
  );
  const pendingTotal = useMemo(
    () =>
      payments
        .filter((p) => p.status === "pending")
        .reduce((sum, p) => sum + p.amount, 0),
    [payments],
  );

  const loadPayments = useCallback(async () => {
    setLoadingPayments(true);
    setError("");
    try {
      const res = await fetch("/api/investor-payments", { cache: "no-store" });
      const data = (await res.json()) as {
        payments?: Payment[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Unable to load payment history.");
        return;
      }
      setPayments(data.payments || []);
    } catch {
      setError("Unable to load payment history.");
    } finally {
      setLoadingPayments(false);
    }
  }, []);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  const startPayment = async () => {
    setStartingPayment(true);
    setError("");
    setActionMessage("");
    try {
      const res = await fetch("/api/investor-payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: Number(amount) }),
      });
      const data = (await res.json()) as {
        payment?: Payment;
        duplicate?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.payment) {
        setError(data.error || "Unable to create payment link.");
        return;
      }
      setPayments((prev) => {
        const rest = prev.filter((p) => p.id !== data.payment?.id);
        return [data.payment as Payment, ...rest];
      });
      setActionMessage(
        data.duplicate
          ? data.message || "Existing active payment loaded."
          : "Payment link created. It opened in a new tab.",
      );
      if (data.payment.paymentUrl) {
        window.open(data.payment.paymentUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setError("Unable to create payment link.");
    } finally {
      setStartingPayment(false);
      setConfirmOpen(false);
    }
  };

  const refreshPayment = async (paymentId: string) => {
    setError("");
    setActionMessage("");
    try {
      const res = await fetch(`/api/investor-payments/${paymentId}/status`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        payment?: Payment;
        error?: string;
      };
      if (!res.ok || !data.payment) {
        setError(data.error || "Unable to refresh payment status.");
        return;
      }
      setPayments((prev) =>
        prev.map((p) =>
          p.id === data.payment?.id ? (data.payment as Payment) : p,
        ),
      );
      setActionMessage("Payment status refreshed.");
    } catch {
      setError("Unable to refresh payment status.");
    }
  };

  const cancelPayment = async (paymentId: string) => {
    setError("");
    setActionMessage("");
    try {
      const res = await fetch(`/api/investor-payments/${paymentId}/cancel`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        payment?: Payment;
        error?: string;
      };
      if (!res.ok || !data.payment) {
        setError(data.error || "Unable to cancel payment.");
        return;
      }
      setPayments((prev) =>
        prev.map((p) =>
          p.id === data.payment?.id
            ? { ...p, ...(data.payment as Payment) }
            : p,
        ),
      );
      setActionMessage("Payment cancelled. You can start a new investment.");
    } catch {
      setError("Unable to cancel payment.");
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f1e8] text-foreground">
      {/* ── Top navigation bar ── */}
      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/90 backdrop-blur-md">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between gap-4 py-4">
            {/* Breadcrumb + title */}
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href="/"
                className="hidden shrink-0 font-body text-xs uppercase tracking-[0.16em] text-muted-foreground transition hover:text-gold sm:block"
              >
                {t("Home")}
              </Link>
              <span className="hidden text-border sm:block">/</span>
              <span className="font-body text-xs uppercase tracking-[0.16em] text-foreground">
                {t("Investor Dashboard")}
              </span>
            </div>

            {/* Nav tabs — desktop */}
            <nav className="hidden items-center gap-1 md:flex" aria-label="Dashboard pages">
              {NAV_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActivePage(tab.id)}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 font-body text-xs uppercase tracking-[0.14em] transition ${
                    activePage === tab.id
                      ? "bg-[linear-gradient(135deg,#173f2b,#0d241a)] text-white shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {tab.icon}
                  {t(tab.label)}
                </button>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/investor-update" })}
                className="flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 font-body text-xs uppercase tracking-[0.14em] text-foreground transition hover:border-red-300 hover:text-red-600"
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  className="h-3.5 w-3.5"
                  aria-hidden
                >
                  <path
                    fillRule="evenodd"
                    d="M10 3.75a.75.75 0 0 0-1.5 0v3.5h-5v-3.5a.75.75 0 0 0-1.5 0v8.5a.75.75 0 0 0 1.5 0v-3.5h5v3.5a.75.75 0 0 0 1.5 0v-8.5Z"
                    clipRule="evenodd"
                  />
                  <path d="M12.78 7.22a.75.75 0 0 1 0 1.06l-2 2a.75.75 0 1 1-1.06-1.06L10.94 8l-1.22-1.22a.75.75 0 1 1 1.06-1.06l2 2Z" />
                </svg>
                <span className="hidden sm:inline">{t("Logout")}</span>
              </button>
            </div>
          </div>

          {/* Nav tabs — mobile */}
          <div className="flex gap-1 overflow-x-auto pb-3 pt-1 md:hidden hide-scrollbar">
            {NAV_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivePage(tab.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 font-body text-xs uppercase tracking-[0.14em] transition ${
                  activePage === tab.id
                    ? "bg-[linear-gradient(135deg,#173f2b,#0d241a)] text-white"
                    : "border border-border text-muted-foreground"
                }`}
              >
                {tab.icon}
                {t(tab.label)}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ── Page content ── */}
      <div className="container mx-auto px-6 py-8">
        {activePage === "overview" ? (
          <OverviewPage
            investorName={investorName}
            paidTotal={paidTotal}
            pendingTotal={pendingTotal}
            highlights={highlights}
            taxItems={taxItems}
            dubaiComparison={dubaiComparison}
          />
        ) : activePage === "payments" ? (
          <PaymentsPage
            payments={payments}
            loadingPayments={loadingPayments}
            error={error}
            actionMessage={actionMessage}
            onRefresh={() => void loadPayments()}
            onRefreshPayment={(id) => void refreshPayment(id)}
            onCancelPayment={(id) => void cancelPayment(id)}
            amount={amount}
            setAmount={setAmount}
            startingPayment={startingPayment}
            onOpenConfirm={() => setConfirmOpen(true)}
          />
        ) : activePage === "market" ? (
          <MarketPage />
        ) : (
          <DocumentsPage />
        )}
      </div>

      {/* ── Confirm payment modal ── */}
      {confirmOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-eco-dark/60 px-5 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-[1.8rem] bg-white p-7 shadow-2xl">
            <span className="font-body text-[0.62rem] uppercase tracking-[0.28em] text-gold">
              {t("Confirm Payment")}
            </span>
            <h2
              id="confirm-title"
              className="mt-3 font-display text-4xl text-foreground"
            >
              {formatCurrency(Number(amount) || 0)}
            </h2>
            <p className="mt-4 font-body text-sm leading-7 text-muted-foreground">
              {t(
                "Confirm that you want to create a PPCBank payment link for this investment amount. The payment page will open in a new tab.",
              )}
            </p>

            {/* Summary row */}
            <div className="mt-5 flex items-center justify-between rounded-xl border border-border bg-[#f9f7f4] px-4 py-3">
              <span className="font-body text-xs uppercase tracking-[0.16em] text-muted-foreground">
                {t("Via")}
              </span>
              <span className="font-body text-sm font-semibold text-foreground">
                PPCBank KHQR
              </span>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-full border border-border px-5 py-3 font-body text-xs uppercase tracking-[0.16em] transition hover:border-gold hover:text-gold"
              >
                {t("Cancel")}
              </button>
              <button
                type="button"
                disabled={startingPayment}
                onClick={() => void startPayment()}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-5 py-3 font-body text-xs uppercase tracking-[0.16em] text-accent-foreground transition hover:scale-[1.01] disabled:opacity-70"
              >
                {startingPayment ? (
                  <>
                    <div className="h-3 w-3 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                    {t("Creating...")}
                  </>
                ) : (
                  t("Confirm & Pay")
                )}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
