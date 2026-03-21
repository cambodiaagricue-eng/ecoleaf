"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

const investorOptions = [
  "Condominium Investment",
  "Villa Investment",
  "End-Use Residence",
  "Rental Yield Strategy",
];

export default function InvestorLeadForm() {
  const { t } = useLanguage();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    interest: investorOptions[0],
    budget: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const updateField =
    (key: keyof typeof form) =>
    (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      setForm((current) => ({
        ...current,
        [key]: event.target.value,
      }));
    };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/investors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          source: "investor-update-page",
        }),
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error || "Unable to save investor enquiry.");
        return;
      }

      setSubmitted(true);
      setForm({
        name: "",
        email: "",
        phone: "",
        interest: investorOptions[0],
        budget: "",
        message: "",
      });
    } catch {
      setError("Unable to save investor enquiry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="investor-form"
      className="rounded-[2rem] border border-white/45 bg-white/86 p-6 shadow-[0_30px_90px_-54px_rgba(32,51,42,0.26)] md:p-8"
    >
      <div className="max-w-2xl">
        <p className="font-body text-xs uppercase tracking-[0.28em] text-gold">
          {t("Private Investor Desk")}
        </p>
        <h2 className="mt-4 font-display text-3xl text-foreground md:text-4xl">
          {t("Request a tailored investor callback")}
        </h2>
        <p className="mt-4 font-body text-sm leading-7 text-muted-foreground">
          {t(
            "Share your preferred asset type, budget range, and contact details. Our team will prepare the right conversation before reaching out.",
          )}
        </p>
      </div>

      {submitted ? (
        <div className="mt-8 rounded-[1.5rem] border border-emerald-200 bg-emerald-50 px-5 py-4 font-body text-sm text-emerald-700">
          {t("Your investor request has been received. Our team will contact you shortly.")}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-8 grid gap-5 lg:grid-cols-2">
        <input
          value={form.name}
          onChange={updateField("name")}
          placeholder={t("Full name")}
          className="rounded-[1.2rem] border border-border bg-white px-4 py-4 font-body text-sm text-foreground outline-none transition focus:border-gold"
        />
        <input
          value={form.email}
          onChange={updateField("email")}
          placeholder={t("Email address")}
          type="email"
          className="rounded-[1.2rem] border border-border bg-white px-4 py-4 font-body text-sm text-foreground outline-none transition focus:border-gold"
        />
        <input
          value={form.phone}
          onChange={updateField("phone")}
          placeholder={t("Phone number")}
          className="rounded-[1.2rem] border border-border bg-white px-4 py-4 font-body text-sm text-foreground outline-none transition focus:border-gold"
        />
        <select
          value={form.interest}
          onChange={updateField("interest")}
          className="rounded-[1.2rem] border border-border bg-white px-4 py-4 font-body text-sm text-foreground outline-none transition focus:border-gold"
        >
          {investorOptions.map((option) => (
            <option key={option} value={option}>
              {t(option)}
            </option>
          ))}
        </select>
        <input
          value={form.budget}
          onChange={updateField("budget")}
          placeholder={t("Indicative budget")}
          className="rounded-[1.2rem] border border-border bg-white px-4 py-4 font-body text-sm text-foreground outline-none transition focus:border-gold lg:col-span-2"
        />
        <textarea
          value={form.message}
          onChange={updateField("message")}
          placeholder={t("Tell us what you're looking for")}
          rows={5}
          className="rounded-[1.2rem] border border-border bg-white px-4 py-4 font-body text-sm text-foreground outline-none transition focus:border-gold lg:col-span-2"
        />

        {error ? (
          <p className="rounded-[1.2rem] border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-600 lg:col-span-2">
            {t(error)}
          </p>
        ) : null}

        <div className="lg:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center rounded-full bg-[linear-gradient(135deg,#f2b23b_0%,#e28300_100%)] px-6 py-4 font-body text-xs uppercase tracking-[0.24em] text-accent-foreground transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? t("Saving Request...") : t("Submit Investor Request")}
          </button>
        </div>
      </form>
    </div>
  );
}
