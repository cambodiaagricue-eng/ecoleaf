"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useLanguage } from "@/components/LanguageProvider";

const NAV_ITEMS = [
  {
    href: "/investor-update",
    label: "Overview",
    exact: true,
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
        <path d="M10 2a.75.75 0 0 1 .75.75v.258a.75.75 0 0 1-1.5 0V2.75A.75.75 0 0 1 10 2ZM5.5 10a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM2 10a.75.75 0 0 1 .75-.75h.258a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 10Zm14.492 0a.75.75 0 0 1 .75-.75h.258a.75.75 0 1 1 0 1.5h-.258a.75.75 0 0 1-.75-.75ZM5.22 5.22a.75.75 0 0 1 1.06 0l.183.183a.75.75 0 1 1-1.06 1.06L5.22 6.28a.75.75 0 0 1 0-1.06Zm9.603 9.603a.75.75 0 0 1 1.06 0 .75.75 0 0 1 0 1.06l-.183.183a.75.75 0 1 1-1.06-1.06l.183-.183ZM5.22 14.78a.75.75 0 0 1 0 1.06l-.183.183a.75.75 0 1 1-1.06-1.06l.183-.183a.75.75 0 0 1 1.06 0Zm9.603-9.603a.75.75 0 0 1 0 1.06l-.183.183a.75.75 0 1 1-1.06-1.06l.183-.183a.75.75 0 0 1 1.06 0ZM10 16.5a.75.75 0 0 1 .75.75v.258a.75.75 0 1 1-1.5 0V17.25A.75.75 0 0 1 10 16.5Z" />
      </svg>
    ),
  },
  {
    href: "/investor-update/payments",
    label: "Payments",
    exact: false,
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
        <path
          fillRule="evenodd"
          d="M1 4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2H1V4Zm0 4h18v8a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8Zm5 3a1 1 0 0 0 0 2h4a1 1 0 1 0 0-2H6Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    href: "/investor-update/market",
    label: "Market",
    exact: false,
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
        <path
          fillRule="evenodd"
          d="M3 3a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H3Zm1 2v9.586l2.293-2.293a1 1 0 0 1 1.414 0L9 14.586l2.293-2.293a1 1 0 0 1 1.414 0L15 14.586V5H4Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    href: "/investor-update/documents",
    label: "Documents",
    exact: false,
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
        <path
          fillRule="evenodd"
          d="M4 2a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.414A2 2 0 0 0 17.414 6L14 2.586A2 2 0 0 0 12.586 2H4Zm2 5a1 1 0 0 1 1-1h6a1 1 0 1 1 0 2H7a1 1 0 0 1-1-1Zm0 3a1 1 0 0 1 1-1h6a1 1 0 1 1 0 2H7a1 1 0 0 1-1-1Zm0 3a1 1 0 0 1 1-1h4a1 1 0 1 1 0 2H7a1 1 0 0 1-1-1Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
] as const;

export default function InvestorDashboardShell({
  children,
  investorName,
}: {
  children: React.ReactNode;
  investorName: string;
}) {
  const pathname = usePathname();
  const { t } = useLanguage();

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <div className="min-h-screen bg-[#f6f1e8]">
      {/* ── Sticky top nav ── */}
      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/90 backdrop-blur-md">
        <div className="container mx-auto px-3 sm:px-6">
          <div className="flex items-center justify-between gap-2 py-3 sm:gap-4 sm:py-4">
            {/* Breadcrumb */}
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
              <Link
                href="/"
                className="hidden shrink-0 font-body text-xs uppercase tracking-[0.16em] text-muted-foreground transition hover:text-gold sm:block"
              >
                {t("Home")}
              </Link>
              <span className="hidden text-border sm:block">/</span>
              <Link
                href="/investor-update"
                className="truncate font-body text-[0.62rem] uppercase tracking-[0.12em] text-muted-foreground transition hover:text-gold sm:text-xs sm:tracking-[0.16em]"
              >
                {t("Investor Portal")}
              </Link>
              {pathname !== "/investor-update" ? (
                <>
                  <span className="hidden text-border min-[380px]:inline">/</span>
                  <span className="hidden max-w-[7rem] truncate font-body text-[0.62rem] uppercase tracking-[0.12em] text-foreground min-[380px]:inline sm:max-w-none sm:text-xs sm:tracking-[0.16em]">
                    {t(
                      NAV_ITEMS.find((n) => n.href === pathname)?.label ?? ""
                    )}
                  </span>
                </>
              ) : null}
            </div>

            {/* Desktop nav */}
            <nav
              className="hidden items-center gap-1 md:flex"
              aria-label="Investor portal navigation"
            >
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 font-body text-xs uppercase tracking-[0.14em] transition ${
                      active
                        ? "bg-[linear-gradient(135deg,#173f2b,#0d241a)] text-white shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.icon}
                    {t(item.label)}
                  </Link>
                );
              })}
            </nav>

            {/* Logout + investor badge */}
            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-1.5 rounded-full border border-gold/25 bg-gold/10 px-3 py-1.5 font-body text-[0.6rem] uppercase tracking-[0.24em] text-[#c97800] lg:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                {investorName}
              </span>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/investor-login" })}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white font-body text-xs uppercase tracking-[0.14em] text-foreground transition hover:border-red-200 hover:text-red-600 sm:h-auto sm:w-auto sm:px-4 sm:py-2"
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

          {/* Mobile nav */}
          <nav
            className="flex gap-1.5 overflow-x-auto pb-2.5 pt-0.5 md:hidden hide-scrollbar"
            aria-label="Investor portal navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 font-body text-[0.66rem] uppercase tracking-[0.1em] transition min-[390px]:gap-2 min-[390px]:px-3.5 min-[390px]:text-xs ${
                    active
                      ? "bg-[linear-gradient(135deg,#173f2b,#0d241a)] text-white"
                      : "border border-border text-muted-foreground"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.icon}
                  {t(item.label)}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* ── Page content ── */}
      <main className="container mx-auto min-w-0 px-3 py-5 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
