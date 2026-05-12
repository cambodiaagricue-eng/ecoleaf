import type { Metadata } from "next";
import PaymentOutcomePage from "@/components/investor/PaymentOutcomePage";

export const metadata: Metadata = {
  title: "Payment Successful | Investor Portal",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function InvestorPaymentSuccessPage({ params }: PageProps) {
  const { id } = await params;

  return <PaymentOutcomePage paymentId={id} outcome="success" />;
}
