import type { Metadata } from "next";
import PaymentOutcomePage from "@/components/investor/PaymentOutcomePage";

export const metadata: Metadata = {
  title: "Payment Cancelled | Investor Portal",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function InvestorPaymentCancelPage({ params }: PageProps) {
  const { id } = await params;

  return <PaymentOutcomePage paymentId={id} outcome="cancel" />;
}
