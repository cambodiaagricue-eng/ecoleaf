"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

// ─── Data ─────────────────────────────────────────────────────────────────────

const INTEREST_OPTIONS = [
  { value: "Condominium Investment", label: "Condominium Investment" },
  { value: "Villa Investment", label: "Villa Investment" },
  { value: "End-Use Residence", label: "End-Use Residence" },
  { value: "Rental Yield Strategy", label: "Rental Yield Strategy" },
];

const BUDGET_OPTIONS = [
  { value: "Under $50,000", label: "Under $50,000" },
  { value: "$50,000 – $100,000", label: "$50,000 – $100,000" },
  { value: "$100,000 – $250,000", label: "$100,000 – $250,000" },
  { value: "$250,000 – $500,000", label: "$250,000 – $500,000" },
  { value: "Above $500,000", label: "Above $500,000" },
  { value: "Flexible", label: "Flexible / Open to discuss" },
];

// ─── Shared styles ────────────────────────────────────────────────────────────

const fieldClass =
  "w-full rounded-xl border border-border bg-white px-4 py-3.5 font-body text-sm text-foreground outline-none transition focus:border-gold placeholder:text-muted-foreground/70";

const selectClass =
  "w-full rounded-xl border border-border bg-white px-4 py-3.5 font-body text-sm text-foreground outline-none transition focus:border-gold appearance-none cursor-pointer";

// ─── Component ────────────────────────────────────────────────────────────────

export default function InvestorLeadForm() {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    interest: INTEREST_OPTIONS[0].value,
    budget: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const updateField =
    (key: keyof typeof form) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
    };

  const markTouched = (key: string) =>
    setTouched((prev) => ({ ...prev, [key]: true }));

  const isEmpty = (v: string) => v.trim() === "";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Mark all required fields touched
    setTouched({ name: true, email: true, phone: true });

    if (isEmpty(form.name) || isEmpty(form.email) || isEmpty(form.phone)) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/investors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source: "investor-update-page" }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to save investor enquiry.");
        return;
      }
      setSubmitted(true);
      setForm({
        name: "",
        email: "",
        phone: "",
        interest: INTEREST_OPTIONS[0].value,
        budget: "",
        message: "",
      });
      setTouched({});
    } catch {
      setError("Unable to save investor enquiry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="investor-form"
      className="overflow-hidden rounded-[2rem] border border-white/45 bg-white/90 shadow-[0_30px_90px_-40px_rgba(32,51,42,0.22)]"
    >
      {/* Form header */}
      <div className="bg-[linear-gradient(135deg,#173f2b_0%,#0d241a_100%)] px-7 py-8 md:px-10 md:py-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/15 px-3 py-1.5 font-body text-[0.6rem] uppercase tracking-[0.3em] text-gold">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          {t("Private Investor Desk")}
        </span>
        <h2 className="mt-4 font-display text-3xl text-white md:text-4xl">
          {t("Request an investor callback")}
        </h2>
        <p className="mt-3 max-w-lg font-body text-sm leading-7 text-white/65">
          {t(
            "Share your preferred asset type, budget range, and contact details. Our team will prepare a tailored conversation before reaching out.",
          )}
        </p>

        {/* Trust indicators */}
        <div className="mt-6 flex flex-wrap gap-4">
          {[
            t("Strictly confidential"),
            t("Typically responds within 24h"),
            t("No obligation"),
          ].map((item) => (
            <span
              key={item}
              className="flex items-center gap-1.5 font-body text-[0.65rem] uppercase tracking-[0.16em] text-white/55"
            >
              <svg
                viewBox="0 0 12 12"
                fill="currentColor"
                className="h-3 w-3 text-gold/70"
                aria-hidden
              >
                <path d="M6 0a6 6 0 1 0 0 12A6 6 0 0 0 6 0Zm3.354 4.646a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708 0l-2-2a.5.5 0 1 1 .708-.708L5 8.293l3.646-3.647a.5.5 0 0 1 .708 0Z" />
              </svg>
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Form body */}
      <div className="px-7 py-8 md:px-10 md:py-10">
        {submitted ? (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-8 w-8 text-emerald-500"
                aria-hidden
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <h3 className="font-display text-2xl text-foreground">
                {t("Request Received")}
              </h3>
              <p className="mt-2 max-w-sm font-body text-sm leading-7 text-muted-foreground">
                {t(
                  "Our investor relations team will review your details and reach out within 24 hours.",
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-2 rounded-full border border-border px-6 py-2.5 font-body text-xs uppercase tracking-[0.18em] text-muted-foreground transition hover:border-gold hover:text-gold"
            >
              {t("Submit another request")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="grid gap-5 lg:grid-cols-2">
              {/* Name */}
              <div>
                <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {t("Full Name")} <span className="text-red-400">*</span>
                </label>
                <input
                  value={form.name}
                  onChange={updateField("name")}
                  onBlur={() => markTouched("name")}
                  placeholder={t("Your full name")}
                  className={`${fieldClass} ${touched.name && isEmpty(form.name) ? "border-red-300" : ""}`}
                  autoComplete="name"
                />
                {touched.name && isEmpty(form.name) ? (
                  <p className="mt-1 font-body text-[0.65rem] text-red-500">
                    {t("Required")}
                  </p>
                ) : null}
              </div>

              {/* Email */}
              <div>
                <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {t("Email Address")} <span className="text-red-400">*</span>
                </label>
                <input
                  value={form.email}
                  onChange={updateField("email")}
                  onBlur={() => markTouched("email")}
                  placeholder="investor@example.com"
                  type="email"
                  className={`${fieldClass} ${touched.email && isEmpty(form.email) ? "border-red-300" : ""}`}
                  autoComplete="email"
                />
                {touched.email && isEmpty(form.email) ? (
                  <p className="mt-1 font-body text-[0.65rem] text-red-500">
                    {t("Required")}
                  </p>
                ) : null}
              </div>

              {/* Phone */}
              <div>
                <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {t("Phone Number")} <span className="text-red-400">*</span>
                </label>
                <input
                  value={form.phone}
                  onChange={updateField("phone")}
                  onBlur={() => markTouched("phone")}
                  placeholder="+1 234 567 8900"
                  type="tel"
                  className={`${fieldClass} ${touched.phone && isEmpty(form.phone) ? "border-red-300" : ""}`}
                  autoComplete="tel"
                />
                {touched.phone && isEmpty(form.phone) ? (
                  <p className="mt-1 font-body text-[0.65rem] text-red-500">
                    {t("Required")}
                  </p>
                ) : null}
              </div>

              {/* Interest */}
              <div>
                <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {t("Investment Interest")}
                </label>
                <div className="relative">
                  <select
                    value={form.interest}
                    onChange={updateField("interest")}
                    className={selectClass}
                  >
                    {INTEREST_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {t(opt.label)}
                      </option>
                    ))}
                  </select>
                  <svg
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    className="pointer-events-none absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  >
                    <path
                      fillRule="evenodd"
                      d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>

              {/* Budget */}
              <div className="lg:col-span-2">
                <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {t("Indicative Budget")}
                </label>
                <div className="relative">
                  <select
                    value={form.budget}
                    onChange={updateField("budget")}
                    className={selectClass}
                  >
                    <option value="">{t("Select a budget range")}</option>
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {t(opt.label)}
                      </option>
                    ))}
                  </select>
                  <svg
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    className="pointer-events-none absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  >
                    <path
                      fillRule="evenodd"
                      d="M4.22 6.22a.75.75 0 0 1 1.06 0L8 8.94l2.72-2.72a.75.75 0 1 1 1.06 1.06l-3.25 3.25a.75.75 0 0 1-1.06 0L4.22 7.28a.75.75 0 0 1 0-1.06Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>

              {/* Message */}
              <div className="lg:col-span-2">
                <label className="mb-1.5 block font-body text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {t("Message")}
                  <span className="ml-2 text-[0.6rem] normal-case tracking-normal text-muted-foreground/60">
                    ({t("optional")})
                  </span>
                </label>
                <textarea
                  value={form.message}
                  onChange={updateField("message")}
                  placeholder={t(
                    "Tell us about your timeline, specific requirements, or any questions you have.",
                  )}
                  rows={4}
                  className={fieldClass}
                />
              </div>

              {/* Error */}
              {error ? (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-600 lg:col-span-2">
                  <svg
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden
                  >
                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14ZM8 4a.905.905 0 0 0-.9.995l.35 3.507a.552.552 0 0 0 1.1 0l.35-3.507A.905.905 0 0 0 8 4Zm.002 6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" />
                  </svg>
                  {t(error)}
                </div>
              ) : null}

              {/* Submit */}
              <div className="lg:col-span-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[linear-gradient(135deg,#f2b23b_0%,#e28300_100%)] px-6 py-4 font-body text-xs uppercase tracking-[0.24em] text-accent-foreground transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                      {t("Submitting...")}
                    </>
                  ) : (
                    t("Submit Investor Request")
                  )}
                </button>
                <p className="mt-3 text-center font-body text-[0.65rem] text-muted-foreground">
                  {t("Your information is encrypted and kept strictly confidential.")}
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
