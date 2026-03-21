import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import BackToAmenitiesButton from "@/components/BackToAmenitiesButton";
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

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,hsl(var(--background))_0%,hsl(var(--card))_52%,hsl(var(--background))_100%)]">
      <section className="relative overflow-hidden py-24">
        <div className="absolute left-[-8rem] top-20 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute right-[-10rem] top-1/3 h-96 w-96 rounded-full bg-eco-green/10 blur-3xl" />

        <div className="container relative mx-auto px-6">
          <BackToAmenitiesButton href="/#residences" />

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/40 shadow-[0_32px_90px_-48px_hsl(150_40%_22%/0.44)]">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={residence.img}
                  alt={residence.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-eco-dark/78 via-eco-dark/12 to-transparent" />
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <p className="font-body text-sm uppercase tracking-[0.34em] text-gold">
                {residence.eyebrow}
              </p>
              <h1 className="mt-4 font-display text-4xl leading-tight text-foreground md:text-6xl">
                {residence.title}
              </h1>
              <p className="mt-3 font-body text-sm uppercase tracking-[0.26em] text-muted-foreground">
                {residence.tag} / {residence.zone}
              </p>
              <p className="mt-6 max-w-xl font-body text-base leading-8 text-muted-foreground">
                {residence.overview}
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.5rem] border border-border/70 bg-white/80 p-5 shadow-[0_18px_50px_-38px_hsl(150_40%_22%/0.3)]">
                  <p className="font-body text-[0.68rem] uppercase tracking-[0.28em] text-gold">
                    Bedrooms
                  </p>
                  <p className="mt-3 font-display text-3xl text-foreground">
                    {residence.beds}
                  </p>
                </div>
                <div className="rounded-[1.5rem] border border-border/70 bg-white/80 p-5 shadow-[0_18px_50px_-38px_hsl(150_40%_22%/0.3)]">
                  <p className="font-body text-[0.68rem] uppercase tracking-[0.28em] text-gold">
                    Footprint
                  </p>
                  <p className="mt-3 font-display text-3xl text-foreground">
                    {residence.area}
                  </p>
                </div>
              </div>

              <div className="mt-10 grid gap-3">
                {residence.highlights.map((highlight) => (
                  <div
                    key={highlight}
                    className="rounded-[1.35rem] border border-border/70 bg-white/80 px-5 py-4 font-body text-sm leading-7 text-foreground shadow-[0_20px_50px_-40px_hsl(150_40%_22%/0.28)]"
                  >
                    {highlight}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
