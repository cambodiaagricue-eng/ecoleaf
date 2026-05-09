"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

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

const STATUS_META: Record<Payment["status"], { label: string; card: string; badge: string; dot: string }> = {
  creating: {
    label: "Creating",
    card: "border-amber-200 bg-amber-50",
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-400",
  },
  pending: {
    label: "Pending",
    card: "border-sky-200 bg-sky-50",
    badge: "border-sky-200 bg-sky-50 text-sky-700",
    dot: "bg-sky-400",
  },
  paid: {
    label: "Paid",
    card: "border-emerald-200 bg-emerald-50",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    card: "border-stone-200 bg-stone-50",
    badge: "border-stone-200 bg-stone-100 text-stone-500",
    dot: "bg-stone-400",
  },
  failed: {
    label: "Failed",
    card: "border-red-200 bg-red-50",
    badge: "border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};

const PROPERTY_LABELS: Record<string, { label: string; tag: string; icon: string }> = {
  "king-villa": { label: "King Villa", tag: "Signature Villa | Landed Collection", icon: "KV" },
  "eco-leaf-tower": { label: "Eco Leaf Tower", tag: "Vertical Collection | Skyline Address", icon: "EL" },
  "queen-a-villa": { label: "Queen A Villa", tag: "Family Villa | Garden District", icon: "QA" },
};

const GOAL_LABELS: Record<string, string> = {
  "rental-yield": "Rental Yield | Passive income via short or long-term rental",
  "capital-growth": "Capital Growth | Hold for appreciation as Phnom Penh expands",
  "end-use": "End-Use Residence | Personal or family primary residence",
  diversify: "Portfolio Diversification | USD-denominated real estate",
};

const TIMELINE_LABELS: Record<string, string> = {
  immediate: "Immediate | Ready to commit now",
  "3months": "Within 3 months | Actively evaluating",
  "6months": "Within 6 months | Early-stage research",
  "12months": "Within 12 months | Long-term planning",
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

function splitInfo(value: string) {
  const [title, detail] = value.split(" | ");
  return { title, detail };
}

function DetailRow({
  label,
  value,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div className="grid gap-1.5 px-4 py-3 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-5 sm:px-6 sm:py-4">
      <dt className="font-body text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground sm:text-xs sm:tracking-[0.16em]">
        {label}
      </dt>
      <dd
        className={`min-w-0 break-words font-body text-sm sm:text-right ${
          accent ? "font-semibold text-foreground" : "text-foreground"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-white">
      <div className="border-b border-border bg-[#f9f7f4] px-4 py-3 sm:px-6 sm:py-4">
        <p className="font-body text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground sm:text-[0.62rem] sm:tracking-[0.24em]">
          {title}
        </p>
      </div>
      {children}
    </section>
  );
}

export default function PaymentDetailPage({ paymentId }: { paymentId: string }) {
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPayment = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/investor-payments/${paymentId}`, {
        cache: "no-store",
      });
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

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-white px-5 py-14 text-center">
        <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-border border-t-gold" />
        <p className="mt-4 font-body text-sm text-muted-foreground">Loading investment detail...</p>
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
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-6 font-body text-sm text-red-700">
          {error || "Payment not found."}
        </div>
      </div>
    );
  }

  const meta = STATUS_META[payment.status] ?? STATUS_META.creating;
  const isPending = payment.status === "pending";
  const isPaid = payment.status === "paid";
  const property = payment.propertyType ? PROPERTY_LABELS[payment.propertyType] : null;
  const goal = payment.investmentGoal ? splitInfo(GOAL_LABELS[payment.investmentGoal] ?? payment.investmentGoal) : null;
  const timeline = payment.investmentTimeline
    ? splitInfo(TIMELINE_LABELS[payment.investmentTimeline] ?? payment.investmentTimeline)
    : null;
  const hasIntent = property || payment.unit || goal || timeline || payment.investmentNotes;

  return (
    <div className="mx-auto max-w-3xl space-y-4 sm:space-y-6">
      <Link
        href="/investor-update/payments"
        className="inline-flex items-center gap-2 font-body text-[0.68rem] uppercase tracking-[0.12em] text-muted-foreground transition hover:text-gold sm:text-xs sm:tracking-[0.16em]"
      >
        <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
          <path fillRule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8Z" clipRule="evenodd" />
        </svg>
        Back to Payments
      </Link>

      <section className={`overflow-hidden rounded-2xl border p-4 sm:p-7 md:p-9 ${meta.card}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-body text-[0.58rem] uppercase tracking-[0.18em] sm:text-[0.6rem] sm:tracking-[0.28em] ${meta.badge}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
              {meta.label}
            </span>
            <p className="mt-4 font-display text-4xl font-normal leading-none text-foreground sm:text-5xl md:text-6xl">
              {formatCurrency(payment.amount)}
            </p>
            <p className="mt-2 break-all font-body text-xs font-semibold text-foreground sm:text-sm">
              {payment.billNumber}
            </p>
            <p className="mt-1 font-body text-[0.68rem] text-muted-foreground sm:text-xs">
              Created {formatDate(payment.createdAt)}
            </p>
          </div>

          {isPending && payment.paymentUrl ? (
            <a
              href={payment.paymentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-eco-green px-4 py-2.5 font-body text-[0.68rem] uppercase tracking-[0.14em] text-white transition hover:bg-eco-dark sm:w-auto sm:px-5 sm:py-3 sm:text-xs sm:tracking-[0.18em]"
            >
              Open Payment Page
            </a>
          ) : null}

          {isPaid ? (
            <div className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-300 bg-white px-4 py-2.5 font-body text-[0.68rem] uppercase tracking-[0.14em] text-emerald-700 sm:w-auto sm:px-5 sm:py-3 sm:text-xs sm:tracking-[0.18em]">
              Payment Confirmed
            </div>
          ) : null}
        </div>
      </section>

      {hasIntent ? (
        <section className="overflow-hidden rounded-2xl border border-border bg-white">
          <div className="bg-[linear-gradient(135deg,#173f2b,#0d241a)] px-4 py-3 sm:px-6 sm:py-4">
            <p className="font-body text-[0.6rem] uppercase tracking-[0.2em] text-gold sm:text-[0.62rem] sm:tracking-[0.24em]">
              Investment Intent
            </p>
            <p className="mt-0.5 font-body text-xs text-white/70 sm:text-sm">
              Preferences captured when this payment was initiated
            </p>
          </div>

          <div className="divide-y divide-border">
            {property ? (
              <div className="flex items-center gap-3 px-4 py-4 sm:gap-5 sm:px-6 sm:py-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#173f2b,#0d241a)] font-body text-xs font-bold text-gold sm:h-12 sm:w-12">
                  {property.icon}
                </div>
                <div className="min-w-0">
                  <p className="font-body text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground sm:text-[0.62rem] sm:tracking-[0.18em]">
                    Property Type
                  </p>
                  <p className="mt-0.5 font-body text-sm font-semibold text-foreground sm:text-base">
                    {property.label}
                  </p>
                  <p className="mt-0.5 font-body text-[0.68rem] text-muted-foreground sm:text-xs">
                    {property.tag}
                  </p>
                </div>
              </div>
            ) : null}

            {payment.unit ? <DetailRow label="Preferred Unit" value={payment.unit} accent /> : null}
            {goal ? (
              <DetailRow
                label="Goal"
                value={
                  <>
                    <span className="font-semibold">{goal.title}</span>
                    {goal.detail ? <span className="block text-xs font-normal text-muted-foreground">{goal.detail}</span> : null}
                  </>
                }
              />
            ) : null}
            {timeline ? (
              <DetailRow
                label="Timeline"
                value={
                  <>
                    <span className="font-semibold">{timeline.title}</span>
                    {timeline.detail ? <span className="block text-xs font-normal text-muted-foreground">{timeline.detail}</span> : null}
                  </>
                }
              />
            ) : null}
            {payment.investmentNotes ? (
              <DetailRow label="Notes" value={<span className="leading-6">{payment.investmentNotes}</span>} />
            ) : null}
          </div>
        </section>
      ) : null}

      <Section title="Payment Details">
        <dl className="divide-y divide-border">
          <DetailRow label="Bill Number" value={payment.billNumber} accent />
          <DetailRow label="Amount" value={`${formatCurrency(payment.amount)} ${payment.currencyCode}`} accent />
          <DetailRow label="Status" value={meta.label} accent />
          <DetailRow label="Reference No." value={payment.referenceNo || "-"} />
          <DetailRow label="Provider Code" value={payment.providerStatusCode || "-"} />
          <DetailRow label="Created" value={formatDate(payment.createdAt)} />
          <DetailRow label="Paid At" value={formatDate(payment.paidAt)} />
          <DetailRow label="Cancelled At" value={formatDate(payment.cancelledAt)} />
          {payment.failedAt ? <DetailRow label="Failed At" value={formatDate(payment.failedAt)} /> : null}
          {payment.failureReason ? (
            <DetailRow label="Failure Reason" value={<span className="text-red-600">{payment.failureReason}</span>} />
          ) : null}
        </dl>
      </Section>

      <Section title="Investor Account">
        <dl className="divide-y divide-border">
          <DetailRow label="Name" value={payment.investorName || "-"} accent />
          <DetailRow label="Email" value={payment.investorEmail || "-"} />
          <DetailRow label="Telegram" value={payment.telegramNumber || "-"} />
        </dl>
      </Section>

      {payment.paymentUrl ? (
        <Section title="Payment Link">
          <div className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-6">
            <a
              href={payment.paymentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 break-all font-body text-xs text-eco-green underline-offset-2 hover:underline sm:text-sm"
            >
              {payment.paymentUrl}
            </a>
            {isPending ? (
              <a
                href={payment.paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-eco-green px-4 py-2 text-center font-body text-[0.68rem] uppercase tracking-[0.12em] text-white transition hover:bg-eco-dark sm:text-xs"
              >
                Open
              </a>
            ) : null}
          </div>
        </Section>
      ) : null}

      <div className="flex flex-wrap gap-2 pb-4 sm:gap-3">
        <Link
          href="/investor-update/payments"
          className="rounded-full border border-border px-4 py-2.5 font-body text-[0.68rem] uppercase tracking-[0.12em] transition hover:border-gold hover:text-gold sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.16em]"
        >
          All Payments
        </Link>
        {isPending ? (
          <Link
            href="/investor-update/payments"
            className="rounded-full bg-eco-green px-4 py-2.5 font-body text-[0.68rem] uppercase tracking-[0.12em] text-white transition hover:bg-eco-dark sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.16em]"
          >
            Verify / Cancel
          </Link>
        ) : null}
      </div>
    </div>
  );
}
