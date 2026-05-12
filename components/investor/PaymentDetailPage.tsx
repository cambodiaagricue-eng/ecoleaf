"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Payment = {
  id: string;
  billNumber: string;
  amount: number;
  currencyCode: string;
  status: "creating" | "pending" | "paid" | "cancelled" | "failed";
  paymentUrl?: string;
  referenceNo?: string;
  providerStatusCode?: string;
  investorName?: string;
  investorEmail?: string;
  telegramNumber?: string;
  createdAt?: string;
  paidAt?: string | null;
  cancelledAt?: string | null;
  failedAt?: string | null;
  failureReason?: string;
  propertyType?: string;
  unit?: string;
  investmentGoal?: string;
  investmentTimeline?: string;
  investmentNotes?: string;
};

const STATUS_META: Record<
  Payment["status"],
  { label: string; tone: string; chip: string; dot: string; helper: string }
> = {
  creating: {
    label: "Creating",
    tone: "border-amber-200 bg-amber-50",
    chip: "border-amber-200 bg-amber-100 text-amber-800",
    dot: "bg-amber-500",
    helper: "The bank link is still being prepared.",
  },
  pending: {
    label: "Awaiting Payment",
    tone: "border-sky-200 bg-sky-50",
    chip: "border-sky-200 bg-sky-100 text-sky-800",
    dot: "bg-sky-500",
    helper: "Open the bank page manually. We will verify every 2 seconds.",
  },
  paid: {
    label: "Paid",
    tone: "border-emerald-200 bg-emerald-50",
    chip: "border-emerald-200 bg-emerald-100 text-emerald-800",
    dot: "bg-emerald-500",
    helper: "This payment is confirmed.",
  },
  cancelled: {
    label: "Cancelled",
    tone: "border-stone-200 bg-stone-50",
    chip: "border-stone-200 bg-stone-100 text-stone-600",
    dot: "bg-stone-400",
    helper: "This payment session is closed.",
  },
  failed: {
    label: "Failed",
    tone: "border-red-200 bg-red-50",
    chip: "border-red-200 bg-red-100 text-red-700",
    dot: "bg-red-500",
    helper: "The payment link could not be completed.",
  },
};

const PROPERTY_LABELS: Record<string, { label: string; detail: string; icon: string }> = {
  "king-villa": { label: "King Villa", detail: "Signature Villa | Landed Collection", icon: "KV" },
  "eco-leaf-tower": { label: "Eco Leaf Tower", detail: "Vertical Collection | Skyline Address", icon: "EL" },
  "queen-a-villa": { label: "Queen A Villa", detail: "Family Villa | Garden District", icon: "QA" },
};

const GOAL_LABELS: Record<string, string> = {
  "rental-yield": "Rental Yield",
  "capital-growth": "Capital Growth",
  "end-use": "End-Use Residence",
  diversify: "Portfolio Diversification",
};

const TIMELINE_LABELS: Record<string, string> = {
  immediate: "Immediate",
  "3months": "Within 3 months",
  "6months": "Within 6 months",
  "12months": "Within 12 months",
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const formatDate = (iso?: string | null) =>
  iso
    ? new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(iso))
    : "-";

function InfoTile({
  label,
  value,
  detail,
}: {
  label: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-white px-4 py-3">
      <p className="font-body text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
      <div className="mt-1 min-w-0 break-words font-body text-sm font-semibold text-foreground">
        {value}
      </div>
      {detail ? <div className="mt-1 font-body text-xs leading-5 text-muted-foreground">{detail}</div> : null}
    </div>
  );
}

function StageRail({ status }: { status: Payment["status"] }) {
  const stages = [
    { key: "creating", label: "Link" },
    { key: "pending", label: "Pay" },
    { key: "paid", label: "Done" },
  ] as const;
  const activeIndex = status === "paid" ? 2 : status === "pending" ? 1 : 0;

  return (
    <div className="grid grid-cols-3 gap-2">
      {stages.map((stage, index) => {
        const active = index <= activeIndex && status !== "cancelled" && status !== "failed";
        return (
          <div
            key={stage.key}
            className={`rounded-lg border px-3 py-2 text-center font-body text-[0.62rem] font-semibold uppercase tracking-[0.14em] ${
              active
                ? "border-eco-green bg-eco-green text-white"
                : "border-border bg-white text-muted-foreground"
            }`}
          >
            {stage.label}
          </div>
        );
      })}
    </div>
  );
}

export default function PaymentDetailPage({ paymentId }: { paymentId: string }) {
  const router = useRouter();
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [checking, setChecking] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<Date | null>(null);

  const loadPayment = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/investor-payments/${paymentId}`, { cache: "no-store" });
      const data = (await res.json()) as { payment?: Payment; error?: string };

      if (!res.ok || !data.payment) {
        setError(data.error ?? "Unable to load payment detail.");
        return;
      }

      setPayment(data.payment);
    } catch {
      setError("Unable to load payment detail.");
    } finally {
      setLoading(false);
    }
  }, [paymentId]);

  useEffect(() => {
    void loadPayment();
  }, [loadPayment]);

  const verifyPayment = useCallback(
    async ({ silent = false }: { silent?: boolean } = {}) => {
      if (!silent) {
        setChecking(true);
        setActionError("");
      }

      try {
        const res = await fetch(`/api/investor-payments/${paymentId}/status`, { method: "POST" });
        const data = (await res.json()) as { payment?: Payment; error?: string };

        if (!res.ok || !data.payment) {
          if (!silent) setActionError(data.error ?? "Unable to verify payment right now.");
          return;
        }

        setPayment(data.payment);
        setLastCheckedAt(new Date());

        if (data.payment.status === "paid") {
          router.replace(`/investor-update/payments/${paymentId}/success`);
        }
      } catch {
        if (!silent) setActionError("Unable to verify payment right now.");
      } finally {
        if (!silent) setChecking(false);
      }
    },
    [paymentId, router],
  );

  useEffect(() => {
    if (payment?.status !== "pending") return;

    const timer = window.setInterval(() => {
      void verifyPayment({ silent: true });
    }, 2000);

    return () => window.clearInterval(timer);
  }, [payment?.status, verifyPayment]);

  const cancelPayment = async () => {
    setCancelling(true);
    setActionError("");

    try {
      const res = await fetch(`/api/investor-payments/${paymentId}/cancel`, { method: "POST" });
      const data = (await res.json()) as { payment?: Payment; error?: string };

      if (!res.ok || !data.payment) {
        setActionError(data.error ?? "Unable to cancel payment right now.");
        return;
      }

      setPayment((current) => (current ? { ...current, ...data.payment } : data.payment ?? null));
      router.replace(`/investor-update/payments/${paymentId}/cancel`);
    } catch {
      setActionError("Unable to cancel payment right now.");
    } finally {
      setCancelling(false);
    }
  };

  const details = useMemo(() => {
    if (!payment) return [];

    return [
      { label: "Bill", value: payment.billNumber },
      { label: "Reference", value: payment.referenceNo || "-" },
      { label: "Provider Code", value: payment.providerStatusCode || "-" },
      { label: "Created", value: formatDate(payment.createdAt) },
      { label: "Paid", value: formatDate(payment.paidAt) },
      { label: "Cancelled", value: formatDate(payment.cancelledAt) },
    ];
  }, [payment]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl rounded-xl border border-border bg-white px-5 py-16 text-center">
        <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-border border-t-gold" />
        <p className="mt-4 font-body text-sm text-muted-foreground">Loading payment stage...</p>
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Link
          href="/investor-update/payments"
          className="inline-flex items-center gap-2 font-body text-xs uppercase tracking-[0.14em] text-muted-foreground transition hover:text-gold"
        >
          Back to Payments
        </Link>
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-6 font-body text-sm text-red-700">
          {error || "Payment not found."}
        </div>
      </div>
    );
  }

  const meta = STATUS_META[payment.status] ?? STATUS_META.creating;
  const property = payment.propertyType ? PROPERTY_LABELS[payment.propertyType] : null;
  const isPending = payment.status === "pending";
  const isClosed = payment.status === "paid" || payment.status === "cancelled" || payment.status === "failed";

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/investor-update/payments"
          className="inline-flex items-center gap-2 font-body text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground transition hover:text-gold"
        >
          <span aria-hidden>{"<-"}</span>
          Back to Payments
        </Link>
        <span className="font-body text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">
          Secure KHQR Stage
        </span>
      </div>

      <section className={`overflow-hidden rounded-xl border ${meta.tone}`}>
        <div className="grid gap-5 p-5 md:grid-cols-[minmax(0,1fr)_320px] md:p-7">
          <div className="min-w-0">
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-body text-[0.62rem] font-semibold uppercase tracking-[0.18em] ${meta.chip}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
              {meta.label}
            </span>
            <h1 className="mt-5 font-display text-4xl leading-none text-foreground sm:text-5xl">
              {formatCurrency(payment.amount)}
            </h1>
            <p className="mt-3 break-all font-body text-sm font-semibold text-foreground">
              {payment.billNumber}
            </p>
            <p className="mt-2 max-w-xl font-body text-sm leading-6 text-muted-foreground">
              {meta.helper}
            </p>
          </div>

          <div className="space-y-3">
            <StageRail status={payment.status} />
            {isPending && payment.paymentUrl ? (
              <div className="grid gap-2">
                <a
                  href={payment.paymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-eco-green px-5 py-3 text-center font-body text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-eco-dark"
                >
                  Open Payment Link
                </a>
                <button
                  type="button"
                  onClick={() => void verifyPayment()}
                  disabled={checking}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-white px-5 py-3 font-body text-xs font-semibold uppercase tracking-[0.16em] transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {checking ? "Checking..." : "Check Now"}
                </button>
              </div>
            ) : null}
            {isPending ? (
              <div className="rounded-lg border border-sky-200 bg-white/80 px-4 py-3">
                <div className="flex items-center gap-2 font-body text-xs font-semibold uppercase tracking-[0.14em] text-sky-700">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-sky-500" />
                  Auto verifying
                </div>
                <p className="mt-2 font-body text-xs leading-5 text-muted-foreground">
                  Polling every 2 seconds. Cancel only happens from the button below.
                </p>
                <p className="mt-1 font-body text-[0.68rem] text-muted-foreground">
                  Last checked: {lastCheckedAt ? lastCheckedAt.toLocaleTimeString() : "waiting"}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {actionError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700">
          {actionError}
        </div>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-xl border border-border bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-body text-[0.62rem] uppercase tracking-[0.2em] text-gold">
                Payment Snapshot
              </p>
              <h2 className="mt-1 font-display text-2xl text-foreground">Transaction Details</h2>
            </div>
            {isPending ? (
              <button
                type="button"
                onClick={() => void cancelPayment()}
                disabled={cancelling}
                className="rounded-full border border-red-200 px-4 py-2.5 font-body text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelling ? "Cancelling..." : "Cancel Payment"}
              </button>
            ) : null}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {details.map((item) => (
              <InfoTile key={item.label} label={item.label} value={item.value} />
            ))}
            {payment.failureReason ? (
              <InfoTile label="Failure Reason" value={payment.failureReason} />
            ) : null}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-white p-4 sm:p-5">
          <p className="font-body text-[0.62rem] uppercase tracking-[0.2em] text-gold">
            Investor Intent
          </p>
          <div className="mt-4 space-y-3">
            {property ? (
              <div className="flex gap-3 rounded-lg border border-border bg-[#f9f7f4] p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-eco-green font-body text-xs font-bold text-white">
                  {property.icon}
                </div>
                <div className="min-w-0">
                  <p className="font-body text-sm font-semibold text-foreground">{property.label}</p>
                  <p className="mt-0.5 font-body text-xs text-muted-foreground">{property.detail}</p>
                </div>
              </div>
            ) : null}
            <InfoTile label="Preferred Unit" value={payment.unit || "-"} />
            <InfoTile label="Goal" value={payment.investmentGoal ? GOAL_LABELS[payment.investmentGoal] ?? payment.investmentGoal : "-"} />
            <InfoTile label="Timeline" value={payment.investmentTimeline ? TIMELINE_LABELS[payment.investmentTimeline] ?? payment.investmentTimeline : "-"} />
            {payment.investmentNotes ? <InfoTile label="Notes" value={payment.investmentNotes} /> : null}
          </div>
        </div>
      </section>

      {payment.paymentUrl ? (
        <section className="rounded-xl border border-border bg-white p-4 sm:p-5">
          <p className="font-body text-[0.62rem] uppercase tracking-[0.2em] text-muted-foreground">
            Bank Link
          </p>
          <a
            href={payment.paymentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block min-w-0 break-all font-body text-sm text-eco-green underline-offset-2 hover:underline"
          >
            {payment.paymentUrl}
          </a>
        </section>
      ) : null}

      <div className="flex flex-wrap gap-2 pb-4">
        <Link
          href="/investor-update/payments"
          className="rounded-full border border-border px-5 py-3 font-body text-xs font-semibold uppercase tracking-[0.16em] transition hover:border-gold hover:text-gold"
        >
          All Payments
        </Link>
        {isClosed ? (
          <Link
            href="/investor-update/payments"
            className="rounded-full bg-eco-green px-5 py-3 font-body text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-eco-dark"
          >
            Start Another
          </Link>
        ) : null}
      </div>
    </div>
  );
}
