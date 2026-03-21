import type { Metadata } from "next";
import Link from "next/link";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import AdminLogoutButton from "@/components/admin/AdminLogoutButton";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { connectToDatabase } from "@/lib/mongoose";
import { Enquiry } from "@/models/Enquiry";
import { InvestorLead } from "@/models/InvestorLead";

export const metadata: Metadata = {
  title: "Admin Dashboard | Eco Leaf",
  robots: {
    index: false,
    follow: false,
  },
};

type AdminPageProps = {
  searchParams: Promise<{
    enquiryPage?: string;
    investorPage?: string;
  }>;
};

type LeadRow = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message?: string;
  source?: string;
  budget?: string;
  interest?: string;
  createdAt: Date | string;
};

const PAGE_SIZE = 8;

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function parsePage(value: string | undefined) {
  const parsed = Number.parseInt(value || "1", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

async function getDashboardData(enquiryPage: number, investorPage: number) {
  await connectToDatabase();

  const enquirySkip = (enquiryPage - 1) * PAGE_SIZE;
  const investorSkip = (investorPage - 1) * PAGE_SIZE;
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 7);

  const monthStarts = Array.from({ length: 6 }, (_, index) => {
    const start = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    return {
      label: start.toLocaleString("en-US", { month: "short" }),
      start,
      end: new Date(start.getFullYear(), start.getMonth() + 1, 1),
    };
  });

  const [
    enquiryTotal,
    investorTotal,
    recentEnquiryTotal,
    recentInvestorTotal,
    enquiries,
    investors,
    investorInterestMix,
  ] = await Promise.all([
    Enquiry.countDocuments(),
    InvestorLead.countDocuments(),
    Enquiry.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    InvestorLead.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    Enquiry.find({})
      .sort({ createdAt: -1 })
      .skip(enquirySkip)
      .limit(PAGE_SIZE)
      .lean<LeadRow[]>(),
    InvestorLead.find({})
      .sort({ createdAt: -1 })
      .skip(investorSkip)
      .limit(PAGE_SIZE)
      .lean<LeadRow[]>(),
    InvestorLead.aggregate<{ _id: string; count: number }>([
      {
        $group: {
          _id: "$interest",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 4 },
    ]),
  ]);

  const monthlyActivity = await Promise.all(
    monthStarts.map(async ({ label, start, end }) => {
      const [enquiriesCount, investorsCount] = await Promise.all([
        Enquiry.countDocuments({ createdAt: { $gte: start, $lt: end } }),
        InvestorLead.countDocuments({ createdAt: { $gte: start, $lt: end } }),
      ]);

      return {
        label,
        enquiries: enquiriesCount,
        investors: investorsCount,
        total: enquiriesCount + investorsCount,
      };
    }),
  );

  return {
    totals: {
      enquiryTotal,
      investorTotal,
      leadTotal: enquiryTotal + investorTotal,
      recentTotal: recentEnquiryTotal + recentInvestorTotal,
    },
    enquiries,
    investors,
    enquiryPageCount: Math.max(1, Math.ceil(enquiryTotal / PAGE_SIZE)),
    investorPageCount: Math.max(1, Math.ceil(investorTotal / PAGE_SIZE)),
    investorInterestMix,
    monthlyActivity,
  };
}

function AdminPagination({
  currentPage,
  pageCount,
  pageKey,
  otherPageKey,
  otherPage,
}: {
  currentPage: number;
  pageCount: number;
  pageKey: "enquiryPage" | "investorPage";
  otherPageKey: "enquiryPage" | "investorPage";
  otherPage: number;
}) {
  if (pageCount <= 1) {
    return null;
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {Array.from({ length: pageCount }, (_, index) => index + 1).map((page) => (
        <Link
          key={page}
          href={`/admin?${pageKey}=${page}&${otherPageKey}=${otherPage}`}
          className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full px-4 font-body text-xs uppercase tracking-[0.2em] transition ${
            page === currentPage
              ? "bg-gold text-accent-foreground"
              : "border border-border bg-white/75 text-foreground hover:border-gold hover:text-gold"
          }`}
        >
          {page}
        </Link>
      ))}
    </div>
  );
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return (
      <main className="min-h-screen bg-[radial-gradient(circle_at_top,hsl(var(--gold)/0.12),transparent_24%),linear-gradient(180deg,hsl(var(--eco-dark))_0%,hsl(var(--eco-green))_100%)]">
        <section className="container mx-auto flex min-h-screen items-center px-6 py-16">
          <div className="grid w-full gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="self-center text-primary-foreground">
              <p className="font-body text-xs uppercase tracking-[0.3em] text-gold">
                Eco Leaf Admin
              </p>
              <h1 className="mt-5 font-display text-5xl leading-tight md:text-6xl">
                Private lead intelligence dashboard
              </h1>
              <p className="mt-6 max-w-xl font-body text-base leading-8 text-primary-foreground/72">
                Review investor interest, enquiry activity, and pipeline data
                from one secured command center.
              </p>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-white/88 p-8 shadow-[0_30px_90px_-50px_rgba(4,18,10,0.52)]">
              <p className="font-body text-xs uppercase tracking-[0.28em] text-gold">
                Admin Access
              </p>
              <h2 className="mt-4 font-display text-3xl text-foreground">
                Sign in to view enquiries and investor leads
              </h2>
              <AdminLoginForm />
            </div>
          </div>
        </section>
      </main>
    );
  }

  const params = await searchParams;
  const enquiryPage = parsePage(params.enquiryPage);
  const investorPage = parsePage(params.investorPage);
  const dashboard = await getDashboardData(enquiryPage, investorPage);
  const chartMax = Math.max(...dashboard.monthlyActivity.map((item) => item.total), 1);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f7f3eb_0%,#ffffff_38%,#f3f7f4_100%)]">
      <section className="bg-[linear-gradient(180deg,hsl(var(--eco-dark))_0%,hsl(var(--eco-green))_100%)] text-primary-foreground">
        <div className="container mx-auto px-6 py-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-body text-xs uppercase tracking-[0.3em] text-gold">
                Secured Admin View
              </p>
              <h1 className="mt-4 font-display text-4xl md:text-5xl">
                Eco Leaf Lead Dashboard
              </h1>
              <p className="mt-4 max-w-2xl font-body text-sm leading-7 text-primary-foreground/72">
                Live overview of investor requests and general enquiries with a
                polished sales-facing presentation.
              </p>
            </div>
            <AdminLogoutButton />
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Total Leads", value: dashboard.totals.leadTotal, tone: "bg-white/10" },
              { label: "Investor Leads", value: dashboard.totals.investorTotal, tone: "bg-gold/15" },
              { label: "Enquiries", value: dashboard.totals.enquiryTotal, tone: "bg-white/10" },
              { label: "Last 7 Days", value: dashboard.totals.recentTotal, tone: "bg-emerald-200/10" },
            ].map((card) => (
              <div
                key={card.label}
                className={`rounded-[1.6rem] border border-white/10 ${card.tone} p-5 backdrop-blur-sm`}
              >
                <p className="font-body text-[0.68rem] uppercase tracking-[0.26em] text-primary-foreground/54">
                  {card.label}
                </p>
                <p className="mt-4 font-display text-4xl text-primary-foreground">
                  {card.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto space-y-8 px-6 py-10">
        <div className="grid gap-8 xl:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-[2rem] border border-border/60 bg-white/88 p-6 shadow-[0_26px_80px_-54px_rgba(32,51,42,0.28)]">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-body text-xs uppercase tracking-[0.28em] text-gold">
                  Lead Activity
                </p>
                <h2 className="mt-3 font-display text-3xl text-foreground">
                  Six-month inflow snapshot
                </h2>
              </div>
              <div className="flex items-center gap-3 font-body text-[0.68rem] uppercase tracking-[0.22em] text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-gold" />
                  Investor
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-eco-green" />
                  Enquiry
                </span>
              </div>
            </div>

            <div className="mt-8 grid h-[260px] grid-cols-6 items-end gap-4">
              {dashboard.monthlyActivity.map((item) => (
                <div key={item.label} className="flex h-full flex-col justify-end gap-3">
                  <div className="flex h-full items-end justify-center gap-2">
                    <div
                      className="w-full max-w-7 rounded-t-2xl bg-gold/85"
                      style={{
                        height: `${Math.max(10, (item.investors / chartMax) * 100)}%`,
                      }}
                    />
                    <div
                      className="w-full max-w-7 rounded-t-2xl bg-eco-green"
                      style={{
                        height: `${Math.max(10, (item.enquiries / chartMax) * 100)}%`,
                      }}
                    />
                  </div>
                  <div className="text-center">
                    <p className="font-body text-xs uppercase tracking-[0.18em] text-foreground">
                      {item.label}
                    </p>
                    <p className="mt-1 font-body text-xs text-muted-foreground">
                      {item.total} leads
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-border/60 bg-white/88 p-6 shadow-[0_26px_80px_-54px_rgba(32,51,42,0.28)]">
            <p className="font-body text-xs uppercase tracking-[0.28em] text-gold">
              Investor Mix
            </p>
            <h2 className="mt-3 font-display text-3xl text-foreground">
              Top demand themes
            </h2>

            <div className="mt-8 space-y-4">
              {dashboard.investorInterestMix.length ? (
                dashboard.investorInterestMix.map((item, index) => (
                  <div key={item._id} className="space-y-2">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-body text-sm text-foreground">
                        {item._id || "Unspecified"}
                      </p>
                      <p className="font-body text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        {item.count}
                      </p>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${index % 2 === 0 ? "bg-gold" : "bg-eco-green"}`}
                        style={{
                          width: `${Math.max(
                            18,
                            (item.count / Math.max(dashboard.totals.investorTotal, 1)) * 100,
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="font-body text-sm leading-7 text-muted-foreground">
                  Investor demand data will appear here once leads start arriving.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-8 xl:grid-cols-2">
          <div className="rounded-[2rem] border border-border/60 bg-white/92 p-6 shadow-[0_26px_80px_-54px_rgba(32,51,42,0.24)]">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-body text-xs uppercase tracking-[0.28em] text-gold">
                  Investor Leads
                </p>
                <h2 className="mt-3 font-display text-3xl text-foreground">
                  Capital-ready conversations
                </h2>
              </div>
              <p className="font-body text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Page {investorPage} / {dashboard.investorPageCount}
              </p>
            </div>

            <div className="mt-8 overflow-hidden rounded-[1.4rem] border border-border/70">
              <div className="overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-0">
                  <thead className="bg-[linear-gradient(180deg,#f7f4ef_0%,#f2efe9_100%)]">
                    <tr>
                      {["Lead", "Interest", "Budget", "Received"].map((label) => (
                        <th
                          key={label}
                          className="px-4 py-4 text-left font-body text-[0.68rem] uppercase tracking-[0.24em] text-muted-foreground"
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {dashboard.investors.map((lead, index) => (
                      <tr key={lead._id} className={index % 2 === 0 ? "bg-white" : "bg-[#fbfaf7]"}>
                        <td className="px-4 py-4 align-top">
                          <p className="font-body text-sm font-semibold text-foreground">
                            {lead.name}
                          </p>
                          <p className="mt-1 font-body text-sm text-muted-foreground">
                            {lead.email}
                          </p>
                          <p className="mt-1 font-body text-sm text-muted-foreground">
                            {lead.phone}
                          </p>
                          {lead.message ? (
                            <p className="mt-3 line-clamp-3 font-body text-sm leading-6 text-foreground/78">
                              {lead.message}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-4 py-4 align-top">
                          <p className="font-body text-sm text-foreground">
                            {lead.interest || "Unspecified"}
                          </p>
                          <p className="mt-2 font-body text-xs uppercase tracking-[0.18em] text-muted-foreground">
                            {lead.source || "website-investor"}
                          </p>
                        </td>
                        <td className="px-4 py-4 align-top font-body text-sm text-foreground">
                          {lead.budget || "Not shared"}
                        </td>
                        <td className="px-4 py-4 align-top font-body text-sm text-muted-foreground">
                          {formatDate(lead.createdAt)}
                        </td>
                      </tr>
                    ))}
                    {!dashboard.investors.length ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-10 text-center font-body text-sm text-muted-foreground"
                        >
                          No investor leads yet.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>

            <AdminPagination
              currentPage={investorPage}
              pageCount={dashboard.investorPageCount}
              pageKey="investorPage"
              otherPageKey="enquiryPage"
              otherPage={enquiryPage}
            />
          </div>

          <div className="rounded-[2rem] border border-border/60 bg-white/92 p-6 shadow-[0_26px_80px_-54px_rgba(32,51,42,0.24)]">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-body text-xs uppercase tracking-[0.28em] text-gold">
                  Enquiries
                </p>
                <h2 className="mt-3 font-display text-3xl text-foreground">
                  General site conversations
                </h2>
              </div>
              <p className="font-body text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Page {enquiryPage} / {dashboard.enquiryPageCount}
              </p>
            </div>

            <div className="mt-8 overflow-hidden rounded-[1.4rem] border border-border/70">
              <div className="overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-0">
                  <thead className="bg-[linear-gradient(180deg,#f7f4ef_0%,#f2efe9_100%)]">
                    <tr>
                      {["Lead", "Message", "Source", "Received"].map((label) => (
                        <th
                          key={label}
                          className="px-4 py-4 text-left font-body text-[0.68rem] uppercase tracking-[0.24em] text-muted-foreground"
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {dashboard.enquiries.map((lead, index) => (
                      <tr key={lead._id} className={index % 2 === 0 ? "bg-white" : "bg-[#fbfaf7]"}>
                        <td className="px-4 py-4 align-top">
                          <p className="font-body text-sm font-semibold text-foreground">
                            {lead.name}
                          </p>
                          <p className="mt-1 font-body text-sm text-muted-foreground">
                            {lead.email}
                          </p>
                          <p className="mt-1 font-body text-sm text-muted-foreground">
                            {lead.phone}
                          </p>
                        </td>
                        <td className="px-4 py-4 align-top">
                          <p className="line-clamp-4 font-body text-sm leading-6 text-foreground/78">
                            {lead.message}
                          </p>
                        </td>
                        <td className="px-4 py-4 align-top font-body text-sm text-foreground">
                          {lead.source || "website-contact"}
                        </td>
                        <td className="px-4 py-4 align-top font-body text-sm text-muted-foreground">
                          {formatDate(lead.createdAt)}
                        </td>
                      </tr>
                    ))}
                    {!dashboard.enquiries.length ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-10 text-center font-body text-sm text-muted-foreground"
                        >
                          No enquiries yet.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>

            <AdminPagination
              currentPage={enquiryPage}
              pageCount={dashboard.enquiryPageCount}
              pageKey="enquiryPage"
              otherPageKey="investorPage"
              otherPage={investorPage}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
