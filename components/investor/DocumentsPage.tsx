"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function DocumentsPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <div>
        <p className="font-body text-[0.62rem] uppercase tracking-[0.28em] text-gold">{t("Secure Documents")}</p>
        <h1 className="mt-1.5 font-display text-3xl text-foreground">{t("Investor Library")}</h1>
        <p className="mt-3 font-body text-sm leading-7 text-muted-foreground">
          {t("All documents are confidential and for verified investor use only. Do not distribute without authorisation.")}
        </p>
      </div>

      <div className="max-w-lg">
        {/* PDF — View only */}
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
          <a
            href="/api/investor-pdf?view=1"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-fit items-center gap-2 rounded-full bg-eco-green px-4 py-2 font-body text-xs uppercase tracking-[0.14em] text-white transition hover:bg-eco-dark"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
              <path d="M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z"/>
              <path d="M0 8s3-5.5 8-5.5S16 8 16 8s-3 5.5-8 5.5S0 8 0 8Zm8 3.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/>
            </svg>
            {t("View Prospectus")}
          </a>
        </div>
      </div>

      {/* Confidentiality notice */}
      <div className="flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <svg viewBox="0 0 20 20" fill="currentColor" className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" aria-hidden>
          <path
            fillRule="evenodd"
            d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z"
            clipRule="evenodd"
          />
        </svg>
        <div>
          <p className="font-body text-sm font-semibold text-amber-800">{t("Confidentiality Notice")}</p>
          <p className="mt-1 font-body text-xs leading-6 text-amber-700">
            {t("These materials are provided exclusively to verified Eco Leaf investors. Unauthorised distribution, reproduction, or disclosure is strictly prohibited and may result in legal action.")}
          </p>
        </div>
      </div>
    </div>
  );
}
