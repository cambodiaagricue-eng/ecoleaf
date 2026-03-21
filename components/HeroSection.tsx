"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useLanguage } from "@/components/LanguageProvider";

const particles = Array.from({ length: 10 }, (_, index) => ({
  id: `particle-${index}`,
  delay: index * 0.8,
  x: 8 + index * 9,
  size: 3 + (index % 5),
  duration: 8 + (index % 4),
}));

const leaves = Array.from({ length: 6 }, (_, index) => ({
  id: `leaf-${index}`,
  delay: index * 1.5,
  x: 12 + index * 15,
  duration: 12 + (index % 3) * 2,
}));

function Particle({
  delay,
  x,
  size,
  duration,
}: {
  delay: number;
  x: number;
  size: number;
  duration: number;
}) {
  return (
    <motion.div
      className="absolute rounded-full bg-gold/20"
      style={{ width: size, height: size, left: `${x}%`, bottom: -10 }}
      animate={{ y: [0, -800], opacity: [0, 0.5, 0.5, 0], rotate: [0, 360] }}
      transition={{ duration, delay, repeat: Infinity, ease: "linear" }}
    />
  );
}

function LeafParticle({
  delay,
  x,
  duration,
}: {
  delay: number;
  x: number;
  duration: number;
}) {
  return (
    <motion.div
      className="absolute bottom-[-20px] text-lg text-eco-green/20"
      style={{ left: `${x}%` }}
      animate={{ y: [0, -900], opacity: [0, 0.4, 0.4, 0], rotate: [0, 180, 360] }}
      transition={{ duration, delay, repeat: Infinity, ease: "linear" }}
    >
      *
    </motion.div>
  );
}

export default function HeroSection() {
  const { t } = useLanguage();
  const headline = t("Voices of Brighter");

  return (
    <section className="relative h-screen overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src="/assets/hero-bg.jpg"
          alt={t("Eco Leaf master planned community aerial view")}
          fill
          priority
          sizes="100vw"
          className="ken-burns object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-eco-dark/60 via-eco-dark/30 to-eco-dark/70" />
      </div>

      <div className="pointer-events-none absolute inset-0">
        {particles.map((particle) => (
          <Particle key={particle.id} {...particle} />
        ))}
        {leaves.map((leaf) => (
          <LeafParticle key={leaf.id} {...leaf} />
        ))}
      </div>

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
          className="mb-6"
        >
          <span className="font-display text-5xl text-primary-foreground md:text-7xl">
            Eco <span className="font-bold text-gold">Leaf</span>
          </span>
        </motion.div>

        <h1 className="font-display text-2xl leading-tight text-primary-foreground md:text-4xl lg:text-5xl">
          {headline.split("").map((character, index) => (
            <motion.span
              key={`${character}-${index}`}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: 0.8 + index * 0.04,
                ease: [0.4, 0, 0.2, 1],
              }}
            >
              {character}
            </motion.span>
          ))}
        </h1>

        <motion.p
          className="mt-6 max-w-lg font-body text-base text-primary-foreground/70 md:text-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.8 }}
        >
          {t(
            "A premier master-planned community in Phnom Penh featuring luxury villas, towers, and world-class amenities.",
          )}
        </motion.p>

        <motion.div
          className="mt-10 flex flex-col gap-4 sm:flex-row"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 2.1 }}
        >
          <button
            onClick={() =>
              document
                .getElementById("residences")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="card-lift rounded-sm bg-gold px-8 py-3 font-body text-sm font-semibold uppercase tracking-wider text-accent-foreground transition-all duration-300 hover:animate-glow-pulse"
          >
            {t("Explore Residences")}
          </button>
          <button
            onClick={() =>
              document
                .getElementById("contact")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="rounded-sm border border-primary-foreground/30 px-8 py-3 font-body text-sm uppercase tracking-wider text-primary-foreground transition-all duration-300 hover:border-gold hover:text-gold"
          >
            {t("Schedule a Visit")}
          </button>
        </motion.div>
      </div>

      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="flex h-10 w-6 justify-center rounded-full border-2 border-primary-foreground/40 pt-2">
          <div className="h-2 w-1 rounded-full bg-gold" />
        </div>
      </motion.div>
    </section>
  );
}
