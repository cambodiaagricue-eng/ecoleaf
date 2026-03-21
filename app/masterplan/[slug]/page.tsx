import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import BackToAmenitiesButton from "@/components/BackToAmenitiesButton";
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

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,hsl(var(--background))_0%,hsl(var(--card))_52%,hsl(var(--background))_100%)]">
      <section className="relative overflow-hidden py-24">
        <div className="absolute left-[-8rem] top-16 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute right-[-10rem] top-1/3 h-96 w-96 rounded-full bg-eco-green/10 blur-3xl" />

        <div className="container relative mx-auto px-6">
          <BackToAmenitiesButton href="/#masterplan" />

          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1fr]">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/40 shadow-[0_32px_90px_-48px_hsl(150_40%_22%/0.44)]">
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={zone.image}
                  alt={zone.label}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 54vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-eco-dark/78 via-eco-dark/14 to-transparent" />
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <p className="font-body text-sm uppercase tracking-[0.34em] text-gold">
                {zone.eyebrow}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 font-body text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                  {zone.zone}
                </span>
                <h1 className="font-display text-4xl leading-tight text-foreground md:text-6xl">
                  {zone.label}
                </h1>
              </div>
              <p className="mt-6 max-w-xl font-body text-base leading-8 text-muted-foreground">
                {zone.overview}
              </p>

              <div className="mt-10 grid gap-3">
                {zone.highlights.map((highlight) => (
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

          <div className="mt-10 overflow-hidden rounded-[2rem] border border-border/60 bg-white/78 p-5 shadow-[0_24px_70px_-48px_hsl(150_40%_22%/0.3)]">
            <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[1.5rem]">
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src="/assets/masterplan.jpg"
                  alt="Eco Leaf Master Plan"
                  fill
                  sizes="(max-width: 1280px) 100vw, 1200px"
                  className="object-cover"
                />
              </div>
              <div
                className="pointer-events-none absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gold bg-gold/20 backdrop-blur-sm"
                style={{ left: zone.x, top: zone.y }}
              >
                <span className="font-body text-[10px] font-bold text-gold">
                  {zone.zone}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
