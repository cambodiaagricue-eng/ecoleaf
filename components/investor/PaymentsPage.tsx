"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";

// ─── Types ────────────────────────────────────────────────────────────────────

type Payment = {
  id: string;
  billNumber: string;
  amount: number;
  currencyCode: string;
  status: "creating" | "pending" | "paid" | "cancelled" | "failed";
  paymentUrl?: string;
  referenceNo?: string;
  createdAt?: string;
  paidAt?: string | null;
  cancelledAt?: string | null;
};

type Prefs = {
  propertyType: string;
  unit: string;
  goal: string;
  timeline: string;
  notes: string;
};

// ─── Static option data (mirrors home page) ──────────────────────────────────

const PROPERTY_TYPES = [
  {
    id: "king-villa",
    label: "King Villa",
    tag: "Signature Villa",
    zone: "Landed Collection",
    desc: "5-bed grand landmark living · 17.5m × 21m",
    icon: "🏛",
  },
  {
    id: "eco-leaf-tower",
    label: "Eco Leaf Tower",
    tag: "Vertical Collection",
    zone: "Skyline Address",
    desc: "1–3 bed tower suites · Elevated urban prestige",
    icon: "🏙",
  },
  {
    id: "queen-a-villa",
    label: "Queen A Villa",
    tag: "Family Villa",
    zone: "Garden District",
    desc: "4-bed family villa · 12m × 12m",
    icon: "🏡",
  },
];

const UNIT_OPTIONS: Record<string, string[]> = {
  "king-villa":       ["King Villa – Type A", "King Villa – Type B", "King Villa – Corner Unit"],
  "eco-leaf-tower":   ["Studio Suite", "1-Bed Suite", "2-Bed Suite", "3-Bed Suite", "Penthouse"],
  "queen-a-villa":    ["Queen A – Type A", "Queen A – Type B", "Queen A – Garden Corner"],
};

const GOALS = [
  { id: "rental-yield",   label: "Rental Yield",        desc: "Earn passive income via short or long-term rental" },
  { id: "capital-growth", label: "Capital Growth",       desc: "Hold for appreciation as Phnom Penh expands" },
  { id: "end-use",        label: "End-Use Residence",    desc: "Personal or family primary residence" },
  { id: "diversify",      label: "Portfolio Diversification", desc: "Add USD-denominated real estate to your portfolio" },
];

const TIMELINES = [
  { id: "immediate",  label: "Immediate",       desc: "Ready to commit now" },
  { id: "3months",    label: "Within 3 months", desc: "Actively evaluating" },
  { id: "6months",    label: "Within 6 months", desc: "Early-stage research" },
  { id: "12months",   label: "Within 12 months",desc: "Long-term planning" },
];

const PRESET_AMOUNTS = ["5000", "10000", "25000", "50000", "100000"];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

const formatDate = (iso?: string | null) => {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
};

const STATUS_META: Record<Payment["status"], { label: string; badge: string; dot: string }> = {
  creating:  { label: "Creating",  badge: "bg-amber-50 text-amber-700 border-amber-200",          dot: "bg-amber-400"   },
  pending:   { label: "Pending",   badge: "bg-sky-50 text-sky-700 border-sky-200",                dot: "bg-sky-400"     },
  paid:      { label: "Paid",      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",    dot: "bg-emerald-500" },
  cancelled: { label: "Cancelled", badge: "bg-stone-100 text-stone-500 border-stone-200",         dot: "bg-stone-400"   },
  failed:    { label: "Failed",    badge: "bg-red-50 text-red-600 border-red-200",                dot: "bg-red-500"     },
};

const PER_PAGE = 6;

// ─── Sub-components ───────────────────────────────────────────────────────────

function StepIndicator({ step }: { step: 1 | 2 }) {
  const steps = ["Investment Preferences", "Amount & Payment"];
  return (
    <div className="flex w-full items-center justify-center gap-0">
      {steps.map((label, i) => {
        const n = i + 1;
        const done    = n < step;
        const current = n === step;
        return (
          <div key={label} className="flex items-center gap-0">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full font-body text-[0.65rem] font-bold transition-all ${
                  done    ? "bg-eco-green text-white" :
                  current ? "bg-gold text-accent-foreground shadow-[0_0_0_4px_hsl(43_80%_50%/0.15)]" :
                            "border-2 border-border bg-white text-muted-foreground"
                }`}
              >
                {done ? (
                  <svg viewBox="0 0 12 12" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                    <path d="M10.28 2.28L3.989 8.575 1.695 6.28A1 1 0 0 0 .28 7.695l3 3a1 1 0 0 0 1.414 0l7-7A1 1 0 0 0 10.28 2.28Z"/>
                  </svg>
                ) : n}
              </div>
              <span className={`font-body text-[0.56rem] uppercase tracking-[0.12em] whitespace-nowrap ${current ? "text-foreground font-semibold" : "text-muted-foreground"}`}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 ? (
              <div className={`mx-2 mb-5 h-px w-10 transition-all ${done ? "bg-eco-green" : "bg-border"}`} />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function SelectCard({
  selected,
  onClick,
  children,
  className = "",
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-xl border text-left transition-all ${
        selected
          ? "border-gold bg-gold/10 shadow-[0_0_0_1px_hsl(43_80%_50%/0.28),0_10px_26px_-22px_rgba(32,51,42,0.45)]"
          : "border-border bg-white hover:border-gold/50 hover:bg-[#fdfcf9]"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function Pagination({ page, pageCount, onPage }: { page: number; pageCount: number; onPage: (n: number) => void }) {
  if (pageCount <= 1) return null;
  return (
    <div className="flex max-w-full flex-wrap items-center gap-1.5">
      <button type="button" disabled={page === 1} onClick={() => onPage(page - 1)}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-border font-body text-xs transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Previous page">‹</button>
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" onClick={() => onPage(n)}
          className={`h-8 min-w-[2rem] rounded-full px-2 font-body text-xs font-semibold transition ${
            n === page ? "bg-gold text-accent-foreground shadow-sm" : "border border-border text-muted-foreground hover:border-gold hover:text-gold"
          }`}>{n}</button>
      ))}
      <button type="button" disabled={page === pageCount} onClick={() => onPage(page + 1)}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-border font-body text-xs transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Next page">›</button>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function PaymentsPage() {
  const { t } = useLanguage();
  const router = useRouter();

  // Payment list state
  const [payments, setPayments]   = useState<Payment[]>([]);
  const [loading, setLoading]     = useState(true);
  const [page, setPage]           = useState(1);
  const [actionMsg, setActionMsg] = useState("");
  const [error, setError]         = useState("");

  // Multi-step form state
  const [step, setStep]           = useState<1 | 2>(1);
  const [prefs, setPrefs]         = useState<Prefs>({
    propertyType: "",
    unit:         "",
    goal:         "",
    timeline:     "",
    notes:        "",
  });
  const [amount, setAmount]       = useState("25000");
  const [starting, setStarting]   = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [stepError, setStepError] = useState("");

  // Reset page on list change
  useEffect(() => { setPage(1); }, [payments.length]);

  const loadPayments = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res  = await fetch("/api/investor-payments", { cache: "no-store" });
      const data = (await res.json()) as { payments?: Payment[]; error?: string };
      if (!res.ok) { setError(data.error ?? "Unable to load payments."); return; }
      setPayments(data.payments ?? []);
    } catch { setError("Unable to load payments."); }
    finally  { setLoading(false); }
  }, []);

  useEffect(() => { void loadPayments(); }, [loadPayments]);

  const startPayment = async () => {
    setStarting(true); setError(""); setActionMsg("");
    try {
      const res  = await fetch("/api/investor-payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(amount),
          propertyType: prefs.propertyType,
          unit:         prefs.unit,
          goal:         prefs.goal,
          timeline:     prefs.timeline,
          notes:        prefs.notes,
        }),
      });
      const data = (await res.json()) as { payment?: Payment; duplicate?: boolean; message?: string; error?: string; timeout?: boolean };
      if (!res.ok || !data.payment) {
        if (data.timeout) {
          // Gateway timeout — payment record exists but no URL yet. Reload list
          // so the user sees the "creating" record, then show retry message.
          void loadPayments();
          setError(data.error ?? "Gateway timeout. Please refresh and try again.");
        } else {
          setError(data.error ?? "Unable to create payment.");
        }
        return;
      }
      setPayments((prev) => [data.payment as Payment, ...prev.filter((p) => p.id !== data.payment?.id)]);
      setActionMsg(data.duplicate ? (data.message ?? "Existing payment loaded.") : "Payment link created.");
      // Reset form to step 1 for next investment
      setStep(1);
      setPrefs({ propertyType: "", unit: "", goal: "", timeline: "", notes: "" });
      setAmount("25000");
      router.push(`/investor-update/payments/${data.payment.id}`);
    } catch { setError("Unable to create payment."); }
    finally  { setStarting(false); setConfirmOpen(false); }
  };

  const refreshPayment = async (id: string) => {
    setError(""); setActionMsg("");
    try {
      const res  = await fetch(`/api/investor-payments/${id}/status`, { method: "POST" });
      const data = (await res.json()) as { payment?: Payment; error?: string };
      if (!res.ok || !data.payment) { setError(data.error ?? "Unable to refresh."); return; }
      setPayments((prev) => prev.map((p) => p.id === data.payment?.id ? (data.payment as Payment) : p));
      setActionMsg("Payment status refreshed.");
    } catch { setError("Unable to refresh."); }
  };

  const cancelPayment = async (id: string) => {
    setError(""); setActionMsg("");
    try {
      const res  = await fetch(`/api/investor-payments/${id}/cancel`, { method: "POST" });
      const data = (await res.json()) as { payment?: Payment; error?: string };
      if (!res.ok || !data.payment) { setError(data.error ?? "Unable to cancel."); return; }
      setPayments((prev) => prev.map((p) => p.id === data.payment?.id ? { ...p, ...(data.payment as Payment) } : p));
      setActionMsg("Payment cancelled.");
    } catch { setError("Unable to cancel."); }
  };

  const goToStep2 = () => {
    if (!prefs.propertyType) { setStepError("Please select a property type to continue."); return; }
    if (!prefs.goal)         { setStepError("Please select your investment goal to continue."); return; }
    if (!prefs.timeline)     { setStepError("Please select your investment timeline to continue."); return; }
    setStepError("");
    setStep(2);
  };

  const selectedProperty = PROPERTY_TYPES.find((p) => p.id === prefs.propertyType);
  const selectedGoal     = GOALS.find((g) => g.id === prefs.goal);
  const selectedTimeline = TIMELINES.find((tl) => tl.id === prefs.timeline);
  const unitOptions      = prefs.propertyType ? UNIT_OPTIONS[prefs.propertyType] ?? [] : [];

  const activePayment = payments.find((p) => ["creating", "pending"].includes(p.status));
  const pageCount     = Math.ceil(payments.length / PER_PAGE);
  const rangeStart    = payments.length === 0 ? 0 : (page - 1) * PER_PAGE + 1;
  const rangeEnd      = Math.min(page * PER_PAGE, payments.length);
  const visible       = payments.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="grid min-w-0 gap-5 sm:gap-8 xl:grid-cols-[minmax(0,1fr)_420px]">

      {/* ── Left: payment history ── */}
      <div className="min-w-0 space-y-4 sm:space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <p className="font-body text-[0.56rem] uppercase tracking-[0.2em] text-gold sm:text-[0.62rem] sm:tracking-[0.28em]">{t("Payment Desk")}</p>
            <h1 className="mt-1 font-display text-2xl leading-tight text-foreground sm:mt-1.5 sm:text-3xl">{t("Investment Payments")}</h1>
          </div>
          <button
            type="button"
            onClick={() => void loadPayments()}
            className="flex w-fit items-center gap-2 rounded-full border border-border bg-white px-4 py-2 font-body text-[0.68rem] uppercase tracking-[0.12em] transition hover:border-gold hover:text-gold sm:px-5 sm:py-2.5 sm:text-xs sm:tracking-[0.16em]"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
              <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 1 1 .908-.416A6 6 0 1 1 8 2v1Z" clipRule="evenodd"/>
              <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466Z"/>
            </svg>
            {t("Refresh")}
          </button>
        </div>

        {actionMsg ? (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-body text-sm text-emerald-700">
            <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden>
              <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14Zm3.354-9.354a.5.5 0 0 0-.708-.708L7 8.586 5.354 6.94a.5.5 0 1 0-.708.708l2 2a.5.5 0 0 0 .708 0l4-4Z"/>
            </svg>
            {actionMsg}
          </div>
        ) : null}
        {error ? (
          <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700">
            <svg viewBox="0 0 16 16" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden>
              <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14ZM8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4Zm.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/>
            </svg>
            {error}
          </div>
        ) : null}

        <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-white">
          <div className="hidden grid-cols-[minmax(0,1fr)_auto_auto] gap-4 border-b border-border bg-[#f9f7f4] px-5 py-3 md:grid">
            <span className="font-body text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">{t("Reference")}</span>
            <span className="font-body text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">{t("Amount")}</span>
            <span className="font-body text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">{t("Actions")}</span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-gold" />
              <span className="font-body text-sm text-muted-foreground">{t("Loading payments...")}</span>
            </div>
          ) : visible.length > 0 ? (
            <div className="divide-y divide-border">
              {visible.map((payment) => {
                const meta = STATUS_META[payment.status];
                return (
                  <div key={payment.id} className="grid min-w-0 gap-3 px-3 py-4 transition-colors hover:bg-[#fafaf8] sm:px-4 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center md:gap-4 md:px-5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="min-w-0 break-all font-body text-xs font-semibold leading-5 text-foreground sm:text-sm">{payment.billNumber}</span>
                        <span className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-body text-[0.62rem] uppercase tracking-[0.12em] ${meta.badge}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                          {meta.label}
                        </span>
                      </div>
                      {payment.createdAt ? (
                        <p className="mt-0.5 font-body text-[0.68rem] text-muted-foreground sm:text-xs">{formatDate(payment.createdAt)}</p>
                      ) : null}
                      {payment.paidAt ? (
                        <p className="mt-0.5 font-body text-[0.68rem] text-emerald-600 sm:text-xs">{t("Paid")} {formatDate(payment.paidAt)}</p>
                      ) : null}
                    </div>
                    <div className="flex items-center justify-between gap-3 md:block">
                      <span className="font-body text-[0.58rem] uppercase tracking-[0.16em] text-muted-foreground md:hidden">{t("Amount")}</span>
                      <p className="font-body text-sm font-semibold text-foreground sm:text-base">{formatCurrency(payment.amount)}</p>
                    </div>
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <Link
                        href={`/investor-update/payments/${payment.id}`}
                        className="rounded-full border border-border px-3 py-1.5 font-body text-[0.6rem] uppercase tracking-[0.12em] transition hover:border-gold hover:text-gold sm:px-3.5 sm:py-2 sm:text-[0.62rem] sm:tracking-[0.14em]"
                      >{t("Details")}</Link>
                      {payment.paymentUrl && payment.status === "pending" ? (
                        <a
                          href={payment.paymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full bg-eco-green px-3 py-1.5 font-body text-[0.6rem] uppercase tracking-[0.12em] text-white transition hover:bg-eco-dark sm:px-3.5 sm:py-2 sm:text-[0.62rem] sm:tracking-[0.14em]"
                        >{t("Pay")}</a>
                      ) : null}
                      {payment.status === "pending" ? (
                        <button
                          type="button"
                          onClick={() => void refreshPayment(payment.id)}
                          className="rounded-full border border-border px-3 py-1.5 font-body text-[0.6rem] uppercase tracking-[0.12em] transition hover:border-gold hover:text-gold sm:px-3.5 sm:py-2 sm:text-[0.62rem] sm:tracking-[0.14em]"
                        >{t("Verify")}</button>
                      ) : null}
                      {["creating", "pending"].includes(payment.status) ? (
                        <button
                          type="button"
                          onClick={() => void cancelPayment(payment.id)}
                          className="rounded-full border border-red-200 px-3 py-1.5 font-body text-[0.6rem] uppercase tracking-[0.12em] text-red-600 transition hover:bg-red-50 sm:px-3.5 sm:py-2 sm:text-[0.62rem] sm:tracking-[0.14em]"
                        >{t("Cancel")}</button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-muted-foreground" aria-hidden>
                  <path fillRule="evenodd" d="M1 4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2H1V4Zm0 4h18v8a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8Z" clipRule="evenodd"/>
                </svg>
              </div>
              <p className="font-body text-sm text-muted-foreground">{t("No payments yet. Start your first investment when ready.")}</p>
            </div>
          )}
        </div>

        {payments.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-body text-xs text-muted-foreground">
              {t("Showing")} {rangeStart}–{rangeEnd} {t("of")} {payments.length} {t("payment(s)")}
            </p>
            <Pagination page={page} pageCount={pageCount} onPage={setPage} />
          </div>
        ) : null}
      </div>

      {/* ── Right: multi-step investment form ── */}
      <div className="h-fit overflow-hidden rounded-2xl border border-border bg-white shadow-[0_22px_70px_-42px_rgba(13,36,26,0.45)]">

        {/* Form header */}
        <div className="bg-[radial-gradient(circle_at_85%_10%,rgba(242,178,59,0.28),transparent_28%),linear-gradient(135deg,#173f2b,#0d241a)] px-4 py-3.5 text-white sm:px-5 sm:py-4">
          <p className="font-body text-[0.56rem] uppercase tracking-[0.2em] text-gold-light sm:text-[0.6rem] sm:tracking-[0.26em]">{t("New Investment")}</p>
          <div className="mt-1 flex items-end justify-between gap-3 sm:gap-4">
            <h2 className="font-display text-[1.35rem] leading-none sm:text-[1.65rem]">{t("Start Investment")}</h2>
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-body text-[0.54rem] uppercase tracking-[0.1em] text-white/80 sm:px-3 sm:text-[0.58rem] sm:tracking-[0.14em]">
              {t("KHQR Ready")}
            </span>
          </div>
        </div>

        {/* Step indicator */}
        <div className="border-b border-border bg-[#fbfaf7] px-3 py-3 sm:px-5">
          <StepIndicator step={step} />
        </div>

        {/* ── Step 1: Preferences ── */}
        {step === 1 ? (
          <div className="space-y-3.5 p-4 sm:space-y-4 sm:p-5">

            {/* Property type */}
            <div>
              <label className="mb-2 block font-body text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-foreground">
                {t("Property Type")} <span className="text-red-400">*</span>
              </label>
              <div className="space-y-1.5 sm:space-y-2">
                {PROPERTY_TYPES.map((prop) => (
                  <SelectCard
                    key={prop.id}
                    selected={prefs.propertyType === prop.id}
                    onClick={() => setPrefs((p) => ({ ...p, propertyType: prop.id, unit: "" }))}
                    className="rounded-lg p-2.5 sm:p-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f7f3ea] text-base leading-none sm:h-9 sm:w-9 sm:text-lg">{prop.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-body text-xs font-semibold text-foreground sm:text-sm">{prop.label}</span>
                          <span className="rounded-full bg-muted px-2 py-0.5 font-body text-[0.55rem] uppercase tracking-[0.1em] text-muted-foreground">
                            {prop.tag}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate font-body text-[0.62rem] text-muted-foreground sm:text-[0.68rem]">{prop.desc}</p>
                      </div>
                      <div className={`h-4 w-4 shrink-0 rounded-full border-2 transition-all ${
                        prefs.propertyType === prop.id
                          ? "border-gold bg-gold"
                          : "border-border bg-white"
                      }`} />
                    </div>
                  </SelectCard>
                ))}
              </div>
            </div>

            {/* Unit preference — shown only after property selected */}
            {prefs.propertyType ? (
              <div>
                <label className="mb-2 block font-body text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-foreground">
                  {t("Preferred Unit")}
                  <span className="ml-1.5 font-normal normal-case tracking-normal text-muted-foreground">
                    ({t("optional")})
                  </span>
                </label>
                <div className="relative">
                  <select
                    value={prefs.unit}
                    onChange={(e) => setPrefs((p) => ({ ...p, unit: e.target.value }))}
                    className="w-full appearance-none rounded-lg border border-border bg-white px-3.5 py-2.5 font-body text-sm text-foreground outline-none transition focus:border-gold"
                  >
                    <option value="">{t("No preference / Open to discuss")}</option>
                    {unitOptions.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                  <svg viewBox="0 0 16 16" fill="currentColor"
                    className="pointer-events-none absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden>
                    <path fillRule="evenodd" d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd"/>
                  </svg>
                </div>
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {/* Investment goal */}
              <div>
                <label className="mb-2 block font-body text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-foreground">
                  {t("Investment Goal")} <span className="text-red-400">*</span>
                </label>
                <div className="grid gap-1.5">
                  {GOALS.map((goal) => (
                    <SelectCard
                      key={goal.id}
                      selected={prefs.goal === goal.id}
                      onClick={() => setPrefs((p) => ({ ...p, goal: goal.id }))}
                      className="rounded-lg px-2.5 py-1.5 sm:px-3 sm:py-2"
                    >
                      <div className="flex items-center justify-between gap-2" title={goal.desc}>
                        <p className="font-body text-[0.66rem] font-semibold leading-5 text-foreground sm:text-[0.72rem]">{goal.label}</p>
                        <div className={`h-3.5 w-3.5 shrink-0 rounded-full border-2 transition-all ${
                          prefs.goal === goal.id ? "border-gold bg-gold" : "border-border bg-white"
                        }`} />
                      </div>
                    </SelectCard>
                  ))}
                </div>
              </div>

              {/* Investment timeline */}
              <div>
                <label className="mb-2 block font-body text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-foreground">
                  {t("Timeline")} <span className="text-red-400">*</span>
                </label>
                <div className="grid gap-1.5">
                  {TIMELINES.map((tl) => (
                    <SelectCard
                      key={tl.id}
                      selected={prefs.timeline === tl.id}
                      onClick={() => setPrefs((p) => ({ ...p, timeline: tl.id }))}
                      className="rounded-lg px-2.5 py-1.5 sm:px-3 sm:py-2"
                    >
                      <div className="flex items-center justify-between gap-2" title={tl.desc}>
                        <p className="font-body text-[0.66rem] font-semibold leading-5 text-foreground sm:text-[0.72rem]">{tl.label}</p>
                        <div className={`h-3.5 w-3.5 shrink-0 rounded-full border-2 transition-all ${
                          prefs.timeline === tl.id ? "border-gold bg-gold" : "border-border bg-white"
                        }`} />
                      </div>
                    </SelectCard>
                  ))}
                </div>
              </div>
            </div>

            {/* Additional notes */}
            <div>
              <label className="mb-2 block font-body text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-foreground">
                {t("Additional Notes")}
                <span className="ml-1.5 font-normal normal-case tracking-normal text-muted-foreground">
                  ({t("optional")})
                </span>
              </label>
              <textarea
                value={prefs.notes}
                onChange={(e) => setPrefs((p) => ({ ...p, notes: e.target.value }))}
                placeholder={t("E.g. specific floor level preference, payment plan questions, joint purchase enquiry...")}
                rows={2}
                className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 font-body text-sm text-foreground outline-none transition focus:border-gold placeholder:text-muted-foreground/60"
              />
            </div>

            {stepError ? (
              <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-600">
                <svg viewBox="0 0 16 16" fill="currentColor" className="mt-0.5 h-4 w-4 shrink-0" aria-hidden>
                  <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14ZM8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4Zm.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/>
                </svg>
                {t(stepError)}
              </div>
            ) : null}

            <button
              type="button"
              onClick={goToStep2}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#173f2b,#0d241a)] px-5 py-2.5 font-body text-[0.68rem] uppercase tracking-[0.14em] text-white transition hover:scale-[1.01] sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.18em]"
            >
              {t("Continue to Amount")}
              <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                <path fillRule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8Z" clipRule="evenodd"/>
              </svg>
            </button>
          </div>
        ) : null}

        {/* ── Step 2: Amount + summary ── */}
        {step === 2 ? (
          <div className="space-y-5 p-6">

            {/* Preference summary card */}
            <div className="rounded-xl border border-border bg-[#f9f7f4] p-4 space-y-3">
              <p className="font-body text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground">{t("Your Preferences")}</p>
              <div className="space-y-2">
                {selectedProperty ? (
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-body text-xs text-muted-foreground">{t("Property")}</span>
                    <span className="font-body text-xs font-semibold text-foreground">
                      {selectedProperty.icon} {selectedProperty.label}
                      {prefs.unit ? ` · ${prefs.unit}` : ""}
                    </span>
                  </div>
                ) : null}
                {selectedGoal ? (
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-body text-xs text-muted-foreground">{t("Goal")}</span>
                    <span className="font-body text-xs font-semibold text-foreground">{selectedGoal.label}</span>
                  </div>
                ) : null}
                {selectedTimeline ? (
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-body text-xs text-muted-foreground">{t("Timeline")}</span>
                    <span className="font-body text-xs font-semibold text-foreground">{selectedTimeline.label}</span>
                  </div>
                ) : null}
                {prefs.notes ? (
                  <div className="flex items-start justify-between gap-4">
                    <span className="font-body text-xs text-muted-foreground shrink-0">{t("Notes")}</span>
                    <span className="font-body text-xs text-foreground text-right">{prefs.notes}</span>
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="font-body text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-eco-green transition hover:text-gold"
              >
                ← {t("Edit preferences")}
              </button>
            </div>

            {/* Amount input */}
            <div>
              <label className="mb-1.5 block font-body text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
                {t("Investment Amount")} <span className="text-red-400">*</span>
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
              <p className="mt-1.5 font-body text-xs text-muted-foreground">{t("Minimum: $1,000")}</p>
            </div>

            {/* Preset amounts */}
            <div className="flex flex-wrap gap-2">
              {PRESET_AMOUNTS.map((preset) => (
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
                <svg viewBox="0 0 16 16" fill="currentColor" className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden>
                  <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14ZM8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4Zm.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/>
                </svg>
                {t("You have an active payment. Cancel it or complete it before starting another.")}
              </div>
            ) : null}

            <button
              type="button"
              disabled={starting}
              onClick={() => setConfirmOpen(true)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#f2b23b_0%,#e28300_100%)] px-6 py-3.5 font-body text-xs uppercase tracking-[0.2em] text-accent-foreground transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {starting ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                  {t("Creating Link...")}
                </>
              ) : t("Create Payment Link")}
            </button>
          </div>
        ) : null}
      </div>

      {/* ── Confirm modal ── */}
      {confirmOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-eco-dark/60 px-5 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-[1.8rem] bg-white p-7 shadow-2xl">
            <span className="font-body text-[0.62rem] uppercase tracking-[0.28em] text-gold">{t("Confirm Investment")}</span>
            <h2 id="confirm-title" className="mt-3 font-display text-4xl text-foreground">
              {formatCurrency(Number(amount) || 0)}
            </h2>
            <p className="mt-3 font-body text-sm leading-7 text-muted-foreground">
              {t("A PPCBank KHQR payment link will be created. You can open it manually on the next screen while we verify it automatically.")}
            </p>

            {/* Summary */}
            <div className="mt-5 divide-y divide-border overflow-hidden rounded-xl border border-border">
              {[
                { label: t("Property"),  value: selectedProperty ? `${selectedProperty.icon} ${selectedProperty.label}${prefs.unit ? ` · ${prefs.unit}` : ""}` : "—" },
                { label: t("Goal"),      value: selectedGoal?.label ?? "—" },
                { label: t("Timeline"),  value: selectedTimeline?.label ?? "—" },
                { label: t("Via"),       value: "PPCBank KHQR" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between gap-4 bg-[#f9f7f4] px-4 py-2.5">
                  <span className="font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
                  <span className="font-body text-xs font-semibold text-foreground text-right">{value}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-full border border-border px-5 py-3 font-body text-xs uppercase tracking-[0.16em] transition hover:border-gold hover:text-gold"
              >{t("Back")}</button>
              <button
                type="button"
                disabled={starting}
                onClick={() => void startPayment()}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-5 py-3 font-body text-xs uppercase tracking-[0.16em] text-accent-foreground transition hover:scale-[1.01] disabled:opacity-70"
              >
                {starting ? (
                  <>
                    <div className="h-3 w-3 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                    {t("Creating...")}
                  </>
                ) : t("Confirm & Pay")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
