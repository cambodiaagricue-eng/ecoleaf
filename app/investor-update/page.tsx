import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/next-auth";
import OverviewPage from "@/components/investor/OverviewPage";

export const metadata: Metadata = {
  title: "Overview | Investor Portal",
  description:
    "A refined overview of Cambodia's 2026 investor case, ownership access, tax advantages, and the Eco Leaf positioning story.",
};

const highlights = [
  {
    title: "US-Dollarized Economy",
    description:
      "Cambodia operates on a dual-currency system heavily dominated by the USD. Property prices, rental income, and resale proceeds are all transacted in USD, reducing exchange-rate friction for international buyers.",
  },
  {
    title: "100% Foreign Ownership",
    description:
      "Through strata titles for condominiums and secure trust structures for landed property, foreign nationals have clear legal pathways to meaningful long-term property control.",
  },
  {
    title: "Unrestricted Capital Flow",
    description:
      "Cambodia allows funds, profits, and dividends to move in and out of the country with fewer capital-control barriers than many neighbouring markets.",
  },
];

const taxItems = [
  {
    title: "Zero Capital Gains Tax (Extended to 2027)",
    description:
      "The 20% CGT on real estate has been deferred to January 1, 2027, creating a clearer runway for investors entering before the deadline.",
  },
  {
    title: "Stamp Duty Exemptions (Through 2026)",
    description:
      "Transfer tax is heavily reduced or exempted for qualifying properties under $210,000 through December 31, 2026, lowering entry costs.",
  },
  {
    title: "Ultra-Low Property Tax",
    description:
      "Annual property tax remains comparatively light at 0.1% calculated on 80% of assessed value, keeping hold costs notably lower than many mature markets.",
  },
];

const dubaiComparison = [
  {
    title: "Entry Price & Upside Potential",
    description:
      "Eco Leaf offers access to luxury real estate at a fraction of Dubai pricing while Phnom Penh continues to build around major infrastructure expansion such as Techo International Airport.",
  },
  {
    title: "High-Yield Rental Income",
    description:
      "Phnom Penh has remained attractive for gross rental yields, supported by diplomats, NGO staff, multinational professionals, and premium local demand.",
  },
  {
    title: "Net Yield Superiority",
    description:
      "Compared with more mature markets, Cambodia's lighter holding costs help preserve more of the spread between gross income and true net return.",
  },
];

export default async function InvestorOverviewPage() {
  // Session is guaranteed by layout — we just need the name for the hero
  const session = await getServerSession(authOptions);
  const investorName = session?.user?.name || "Investor";

  return (
    <OverviewPage
      investorName={investorName}
      paidTotal={0}
      pendingTotal={0}
      highlights={highlights}
      taxItems={taxItems}
      dubaiComparison={dubaiComparison}
    />
  );
}
