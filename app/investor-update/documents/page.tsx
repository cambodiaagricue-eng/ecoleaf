import type { Metadata } from "next";
import DocumentsPage from "@/components/investor/DocumentsPage";

export const metadata: Metadata = {
  title: "Documents | Investor Portal",
  description: "Confidential investor prospectus and presentation materials.",
};

export default function InvestorDocumentsPage() {
  return <DocumentsPage />;
}
