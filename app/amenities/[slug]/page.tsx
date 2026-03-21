import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackToAmenitiesButton from "@/components/BackToAmenitiesButton";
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

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,hsl(var(--background))_0%,hsl(var(--card))_55%,hsl(var(--background))_100%)]">
      <section className="relative overflow-hidden py-24">
        <div className="absolute left-[-6rem] top-24 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute right-[-8rem] top-1/3 h-80 w-80 rounded-full bg-eco-green/10 blur-3xl" />

        <div className="container relative mx-auto px-6">
          <BackToAmenitiesButton />

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.08fr_0.92fr]">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/40 shadow-[0_28px_90px_-50px_hsl(150_40%_22%/0.48)]">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={amenity.img}
                  alt={amenity.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-eco-dark/75 via-eco-dark/15 to-transparent" />
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <p className="font-body text-sm uppercase tracking-[0.34em] text-gold">
                {amenity.eyebrow}
              </p>
              <h1 className="mt-4 font-display text-4xl leading-tight text-foreground md:text-6xl">
                {amenity.title}
              </h1>
              <p className="mt-6 max-w-xl font-body text-base leading-8 text-muted-foreground">
                {amenity.overview}
              </p>

              <div className="mt-10 grid gap-3">
                {amenity.highlights.map((highlight) => (
                  <div
                    key={highlight}
                    className="rounded-[1.35rem] border border-border/70 bg-white/80 px-5 py-4 font-body text-sm leading-7 text-foreground shadow-[0_20px_50px_-40px_hsl(150_40%_22%/0.3)]"
                  >
                    {highlight}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-16 rounded-[2rem] border border-border/60 bg-white/78 p-6 shadow-[0_26px_80px_-54px_hsl(150_40%_22%/0.22)] md:p-8">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="font-body text-xs uppercase tracking-[0.3em] text-gold">
                  Continue Exploring
                </p>
                <h2 className="mt-3 font-display text-3xl text-foreground">
                  Discover more lifestyle highlights
                </h2>
              </div>
              <p className="max-w-xl font-body text-sm leading-7 text-muted-foreground">
                Move seamlessly through the rest of the Eco Leaf amenity
                collection and explore what completes the community experience.
              </p>
            </div>

            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              {relatedAmenities.map((item) => (
                <Link
                  key={item.slug}
                  href={`/amenities/${item.slug}`}
                  className="group overflow-hidden rounded-[1.6rem] border border-border/70 bg-background shadow-[0_24px_70px_-48px_hsl(150_40%_22%/0.24)] transition hover:-translate-y-1 hover:border-gold/35"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <Image
                      src={item.img}
                      alt={item.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-eco-dark/75 via-eco-dark/15 to-transparent" />
                  </div>

                  <div className="p-5">
                    <p className="font-body text-[0.68rem] uppercase tracking-[0.28em] text-gold">
                      {item.eyebrow}
                    </p>
                    <h3 className="mt-3 font-display text-2xl text-foreground transition group-hover:text-eco-green">
                      {item.title}
                    </h3>
                    <p className="mt-3 font-body text-sm leading-7 text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
