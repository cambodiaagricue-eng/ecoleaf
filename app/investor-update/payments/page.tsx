import type { Metadata } from "next";
import PaymentsPage from "@/components/investor/PaymentsPage";

export const metadata: Metadata = {
  title: "Payments | Investor Portal",
  description: "Create and manage your PPCBank KHQR investment payment links.",
};

export default function InvestorPaymentsPage() {
  return <PaymentsPage />;
}
