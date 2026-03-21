"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import ScrollReveal from "@/components/ScrollReveal";
import { amenities } from "@/data/amenities";

export default function AmenitiesSection() {
  const { t } = useLanguage();
  const reference = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: reference,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);

  return (
    <section
      id="amenities"
      ref={reference}
      className="relative overflow-x-clip bg-[linear-gradient(180deg,hsl(var(--background))_0%,hsl(var(--card))_55%,hsl(var(--background))_100%)] py-24"
    >
      <div className="absolute left-[-6rem] top-24 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
      <div className="absolute right-[-8rem] top-1/3 h-80 w-80 rounded-full bg-eco-green/10 blur-3xl" />

      <div className="container relative mx-auto px-6">
        <ScrollReveal>
          <p className="mb-3 text-center font-body text-sm uppercase tracking-[0.3em] text-gold">
            {t("The Experience")}
          </p>
          <h2 className="mb-4 text-center font-display text-3xl text-foreground md:text-5xl">
            {t("World-Class Amenities")}
          </h2>
          <p className="mx-auto mb-16 max-w-2xl text-center font-body text-muted-foreground">
            {t(
              "Every detail of Eco Leaf is designed to elevate your lifestyle with unmatched facilities and services.",
            )}
          </p>
        </ScrollReveal>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {amenities.map((amenity, index) => (
            <ScrollReveal key={amenity.title} delay={index * 0.1}>
              <Link href={`/amenities/${amenity.slug}`} className="block">
                <motion.div
                  className="card-lift group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-lg"
                  style={index === 0 ? { y } : undefined}
                >
                  <Image
                    src={amenity.img}
                    alt={t(amenity.title)}
                    fill
                    sizes="(max-width: 1024px) 50vw, 33vw"
                    className="ken-burns object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-eco-dark/80 via-eco-dark/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <h3 className="mb-1 font-display text-lg text-primary-foreground">
                      {t(amenity.title)}
                    </h3>
                    <p className="font-body text-xs leading-relaxed text-primary-foreground/70">
                      {t(amenity.desc)}
                    </p>
                  </div>
                  <div className="absolute right-3 top-3 h-2 w-2 rounded-full bg-gold opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </motion.div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
