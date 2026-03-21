import type { Metadata } from "next";
import type { AdminLeadRow } from "@/components/admin/AdminLeadTable";
import AdminDashboardView from "@/components/admin/AdminDashboardView";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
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

type StatusBucket = {
  _id: string;
  count: number;
};

const PAGE_SIZE = 8;

function parsePage(value: string | undefined) {
  const parsed = Number.parseInt(value || "1", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function normalizeStatuses(buckets: StatusBucket[]) {
  const base = {
    new: 0,
    reviewed: 0,
    contacted: 0,
  };

  for (const bucket of buckets) {
    if (bucket._id in base) {
      base[bucket._id as keyof typeof base] = bucket.count;
    }
  }

  return base;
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
    enquiryStatusBuckets,
    investorStatusBuckets,
  ] = await Promise.all([
    Enquiry.countDocuments(),
    InvestorLead.countDocuments(),
    Enquiry.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    InvestorLead.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    Enquiry.find({})
      .sort({ createdAt: -1 })
      .skip(enquirySkip)
      .limit(PAGE_SIZE)
      .lean<AdminLeadRow[]>(),
    InvestorLead.find({})
      .sort({ createdAt: -1 })
      .skip(investorSkip)
      .limit(PAGE_SIZE)
      .lean<AdminLeadRow[]>(),
    InvestorLead.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$interest", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    Enquiry.aggregate<StatusBucket[]>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    InvestorLead.aggregate<StatusBucket[]>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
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
    enquiryStatuses: normalizeStatuses(
      enquiryStatusBuckets as unknown as StatusBucket[],
    ),
    investorStatuses: normalizeStatuses(
      investorStatusBuckets as unknown as StatusBucket[],
    ),
    monthlyActivity,
  };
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

  return (
    <AdminDashboardView
      data={dashboard}
      enquiryPage={enquiryPage}
      investorPage={investorPage}
    />
  );
}
