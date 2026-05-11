"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type PaymentOutcomePageProps = {
  paymentId: string;
  outcome: "success" | "cancel";
};

const OUTCOME_COPY = {
  success: {
    eyebrow: "Payment Confirmed",
    title: "Investment payment received",
    body: "Your payment was verified successfully. We will take you back to the payments desk shortly.",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    panel: "border-emerald-200 bg-emerald-50",
    dot: "bg-emerald-500",
  },
  cancel: {
    eyebrow: "Payment Cancelled",
    title: "Payment session cancelled",
    body: "This payment is no longer active. You can return to the payments desk and start a new link when ready.",
    badge: "bg-stone-100 text-stone-600 border-stone-200",
    panel: "border-stone-200 bg-stone-50",
    dot: "bg-stone-400",
  },
};

export default function PaymentOutcomePage({ paymentId, outcome }: PaymentOutcomePageProps) {
  const router = useRouter();
  const [seconds, setSeconds] = useState(5);
  const copy = OUTCOME_COPY[outcome];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (seconds === 0) {
      router.replace("/investor-update/payments");
    }
  }, [router, seconds]);

  return (
    <div className="mx-auto max-w-2xl space-y-4 sm:space-y-6">
      <section className={`overflow-hidden rounded-2xl border p-5 text-center sm:p-9 ${copy.panel}`}>
        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-body text-[0.6rem] uppercase tracking-[0.22em] ${copy.badge}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${copy.dot}`} />
          {copy.eyebrow}
        </span>
        <h1 className="mt-5 font-display text-4xl leading-tight text-foreground sm:text-5xl">
          {copy.title}
        </h1>
        <p className="mx-auto mt-4 max-w-lg font-body text-sm leading-7 text-muted-foreground">
          {copy.body}
        </p>
        <p className="mt-5 font-body text-xs uppercase tracking-[0.16em] text-muted-foreground">
          Redirecting in {seconds}s
        </p>
      </section>

      <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
        <Link
          href="/investor-update/payments"
          className="rounded-full bg-eco-green px-5 py-3 font-body text-xs uppercase tracking-[0.16em] text-white transition hover:bg-eco-dark"
        >
          Back to Payments
        </Link>
        <Link
          href={`/investor-update/payments/${paymentId}`}
          className="rounded-full border border-border px-5 py-3 font-body text-xs uppercase tracking-[0.16em] transition hover:border-gold hover:text-gold"
        >
          View Detail
        </Link>
      </div>
    </div>
  );
}
