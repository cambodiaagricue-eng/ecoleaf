import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/next-auth";
import InvestorDashboardShell from "@/components/investor/InvestorDashboardShell";

export default async function InvestorUpdateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/investor-login");
  }

  return (
    <InvestorDashboardShell investorName={session.user.name || "Investor"}>
      {children}
    </InvestorDashboardShell>
  );
}
