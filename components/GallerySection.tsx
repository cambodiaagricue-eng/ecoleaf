"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import ScrollReveal from "@/components/ScrollReveal";

const images = [
  { src: "/assets/hero-bg.jpg", alt: "Eco Leaf aerial view" },
  { src: "/assets/main-gate.jpg", alt: "Main Gate" },
  { src: "/assets/king-villa.jpg", alt: "King Villa" },
  { src: "/assets/eco-tower.jpg", alt: "Eco Leaf Tower" },
  { src: "/assets/sport-center.jpg", alt: "Sport Center" },
  { src: "/assets/sky-pool.jpg", alt: "Sky Pool" },
  { src: "/assets/restaurant.jpg", alt: "Restaurant" },
  { src: "/assets/canal-walk.jpg", alt: "Canal Sidewalk" },
  { src: "/assets/sale-gallery.jpg", alt: "Sale Gallery" },
  { src: "/assets/food-center.jpg", alt: "Food Center" },
  { src: "/assets/playground.jpg", alt: "Playground" },
  { src: "/assets/hero-bg.jpg", alt: "Community overview" },
];

export default function GallerySection() {
  const { t } = useLanguage();
  const [lightbox, setLightbox] = useState<number | null>(null);

  return (
    <section id="gallery" className="bg-background py-24">
      <div className="container mx-auto px-6">
        <ScrollReveal>
          <p className="mb-3 text-center font-body text-sm uppercase tracking-[0.3em] text-gold">
            {t("Visual Journey")}
          </p>
          <h2 className="mb-16 text-center font-display text-3xl text-foreground md:text-5xl">
            {t("Gallery")}
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <ScrollReveal key={image.alt + index} delay={index * 0.06}>
              <motion.div
                className="group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-lg"
                whileHover={{ scale: 1.03 }}
                transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                onClick={() => setLightbox(index)}
              >
                <Image
                  src={image.src}
                  alt={t(image.alt)}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                  className="ken-burns object-cover"
                />
                <motion.div
                  className="absolute inset-0 flex items-end bg-eco-dark/0 p-3"
                  whileHover={{ backgroundColor: "rgba(5,20,10,0.3)" }}
                  transition={{ duration: 0.3 }}
                >
                  <span className="font-body text-xs text-primary-foreground/0 transition-colors group-hover:text-primary-foreground/80">
                    {t(image.alt)}
                  </span>
                </motion.div>
              </motion.div>
            </ScrollReveal>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {lightbox !== null ? (
          <motion.div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-eco-dark/95 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
          >
            <motion.div
              className="relative h-[85vh] w-full max-w-6xl"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              onClick={(event) => event.stopPropagation()}
            >
              <Image
                src={images[lightbox].src}
                alt={t(images[lightbox].alt)}
                fill
                sizes="100vw"
                className="rounded-lg object-contain"
              />
            </motion.div>

            <div className="absolute right-6 top-6 flex items-center gap-4">
              <span className="font-body text-sm text-primary-foreground/60">
                {t(images[lightbox].alt)}
              </span>
              <button
                className="font-body text-sm tracking-wider text-primary-foreground"
                onClick={() => setLightbox(null)}
                aria-label={t("Close gallery")}
              >
                ×
              </button>
            </div>

            {lightbox > 0 ? (
              <button
                className="absolute left-6 top-1/2 -translate-y-1/2 text-3xl text-primary-foreground transition-colors hover:text-gold"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightbox(lightbox - 1);
                }}
                aria-label={t("Previous image")}
              >
                ‹
              </button>
            ) : null}

            {lightbox < images.length - 1 ? (
              <button
                className="absolute right-6 top-1/2 -translate-y-1/2 text-3xl text-primary-foreground transition-colors hover:text-gold"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightbox(lightbox + 1);
                }}
                aria-label={t("Next image")}
              >
                ›
              </button>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
