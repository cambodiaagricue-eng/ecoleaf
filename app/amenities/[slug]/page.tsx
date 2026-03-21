import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AmenityDetailView from "@/components/AmenityDetailView";
import { amenities, getAmenityBySlug } from "@/data/amenities";

type AmenityPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  return amenities.map((amenity) => ({ slug: amenity.slug }));
}

export async function generateMetadata({ params }: AmenityPageProps): Promise<Metadata> {
  const { slug } = await params;
  const amenity = getAmenityBySlug(slug);

  if (!amenity) {
    return {
      title: "Amenity Not Found | Eco Leaf",
    };
  }

  return {
    title: `${amenity.title} | Eco Leaf`,
    description: amenity.desc,
  };
}

export default async function AmenityPage({ params }: AmenityPageProps) {
  const { slug } = await params;
  const amenity = getAmenityBySlug(slug);

  if (!amenity) {
    notFound();
  }

  const relatedAmenities = amenities
    .filter((item) => item.slug !== amenity.slug)
    .slice(0, 3);

  return <AmenityDetailView amenity={amenity} relatedAmenities={relatedAmenities} />;
}
