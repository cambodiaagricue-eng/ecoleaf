import type { Metadata } from "next";
import MarketPage from "@/components/investor/MarketPage";

export const metadata: Metadata = {
  title: "Market | Investor Portal",
  description: "Cambodia capital growth index, regional comparisons, and rental yield data.",
};

export default function InvestorMarketPage() {
  return <MarketPage />;
}
