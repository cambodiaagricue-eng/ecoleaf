import type { Metadata } from "next";
import PaymentDetailPage from "@/components/investor/PaymentDetailPage";

export const metadata: Metadata = {
  title: "Payment Detail | Investor Portal",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function InvestorPaymentDetailPage({ params }: PageProps) {
  const { id } = await params;

  return <PaymentDetailPage paymentId={id} />;
}
