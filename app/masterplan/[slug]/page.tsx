import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MasterPlanDetailView from "@/components/MasterPlanDetailView";
import { getMasterPlanZoneBySlug, masterPlanZones } from "@/data/masterplan";

type MasterPlanPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  return masterPlanZones.map((zone) => ({ slug: zone.slug }));
}

export async function generateMetadata({
  params,
}: MasterPlanPageProps): Promise<Metadata> {
  const { slug } = await params;
  const zone = getMasterPlanZoneBySlug(slug);

  if (!zone) {
    return {
      title: "Master Plan Zone Not Found | Eco Leaf",
    };
  }

  return {
    title: `${zone.label} | Eco Leaf`,
    description: zone.desc,
  };
}

export default async function MasterPlanPage({ params }: MasterPlanPageProps) {
  const { slug } = await params;
  const zone = getMasterPlanZoneBySlug(slug);

  if (!zone) {
    notFound();
  }

  return <MasterPlanDetailView zone={zone} />;
}
