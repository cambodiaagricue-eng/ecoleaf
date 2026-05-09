import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/next-auth";
import InvestorAuthGate from "@/components/InvestorAuthGate";

export const metadata: Metadata = {
  title: "Investor Login | Eco Leaf",
  description: "Sign in or register for the Eco Leaf investor portal.",
};

export default async function InvestorLoginPage() {
  const session = await getServerSession(authOptions);

  // Already authenticated — go straight to dashboard
  if (session?.user) {
    redirect("/investor-update");
  }

  return <InvestorAuthGate />;
}
