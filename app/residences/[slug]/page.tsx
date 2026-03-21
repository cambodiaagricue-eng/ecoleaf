import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ResidenceDetailView from "@/components/ResidenceDetailView";
import { getResidenceBySlug, residences } from "@/data/residences";

type ResidencePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  return residences.map((residence) => ({ slug: residence.slug }));
}

export async function generateMetadata({
  params,
}: ResidencePageProps): Promise<Metadata> {
  const { slug } = await params;
  const residence = getResidenceBySlug(slug);

  if (!residence) {
    return {
      title: "Residence Not Found | Eco Leaf",
    };
  }

  return {
    title: `${residence.title} | Eco Leaf`,
    description: residence.desc,
  };
}

export default async function ResidencePage({ params }: ResidencePageProps) {
  const { slug } = await params;
  const residence = getResidenceBySlug(slug);

  if (!residence) {
    notFound();
  }

  return <ResidenceDetailView residence={residence} />;
}
