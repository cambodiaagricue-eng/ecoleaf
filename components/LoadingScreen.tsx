"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { amenities } from "@/data/amenities";
import { masterPlanZones } from "@/data/masterplan";
import { residences } from "@/data/residences";

const SESSION_KEY = "eco-leaf-loader-seen";
const CACHE_NAME = "eco-leaf-assets-v1";
const MIN_LOADER_MS = 1200;
const MAX_WAIT_MS = 5000;

const CORE_ASSET_URLS = [
  "/assets/hero-bg.jpg",
  "/assets/king-villa.jpg",
  "/assets/eco-tower.jpg",
  "/assets/sport-center.jpg",
  "/assets/sky-pool.jpg",
  "/assets/restaurant.jpg",
  "/assets/canal-walk.jpg",
  "/assets/masterplan.jpg",
  "/assets/main-gate.jpg",
  "/assets/sale-gallery.jpg",
  "/assets/food-center.jpg",
  "/assets/playground.jpg",
];

const IMAGE_URLS = Array.from(
  new Set([
    ...CORE_ASSET_URLS,
    ...amenities.map((item) => item.img),
    ...residences.map((item) => item.img),
    ...masterPlanZones.map((item) => item.image),
  ]),
);

const ROUTE_URLS = [
  "/",
  "/investor-update",
  ...amenities.map((item) => `/amenities/${item.slug}`),
  ...residences.map((item) => `/residences/${item.slug}`),
  ...masterPlanZones.map((item) => `/masterplan/${item.slug}`),
];

function preloadImage(url: string) {
  return new Promise<void>((resolve) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.src = url;
  });
}

async function cacheAssets(urls: string[]) {
  if (typeof window === "undefined" || !("caches" in window)) {
    return;
  }

  try {
    const cache = await window.caches.open(CACHE_NAME);
    await Promise.allSettled(
      urls.map(async (url) => {
        const match = await cache.match(url);

        if (match) {
          return;
        }

        const response = await fetch(url, { cache: "force-cache" });
        if (response.ok) {
          await cache.put(url, response.clone());
        }
      }),
    );
  } catch {
    // Keep the loader resilient even if Cache Storage is unavailable.
  }
}

async function warmRoutes(urls: string[]) {
  if (typeof window === "undefined") {
    return;
  }

  await Promise.allSettled(
    urls.map(async (url) => {
      const response = await fetch(url, {
        method: "GET",
        cache: "force-cache",
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error(`Failed to warm route ${url}`);
      }

      return response.text();
    }),
  );
}

async function waitForFonts() {
  if (typeof document === "undefined" || !("fonts" in document)) {
    return;
  }

  try {
    await document.fonts.ready;
  } catch {
    // Ignore font readiness errors and continue.
  }
}

async function warmAssets() {
  await Promise.allSettled([
    Promise.allSettled(IMAGE_URLS.map((url) => preloadImage(url))),
    cacheAssets(IMAGE_URLS),
    warmRoutes(ROUTE_URLS),
    waitForFonts(),
  ]);
}

export default function LoadingScreen({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    const hasSeenLoader = window.sessionStorage.getItem(SESSION_KEY) === "1";

    if (hasSeenLoader) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const minDelay = new Promise<void>((resolve) => {
      window.setTimeout(resolve, MIN_LOADER_MS);
    });

    const maxWait = new Promise<void>((resolve) => {
      window.setTimeout(resolve, MAX_WAIT_MS);
    });

    Promise.race([Promise.all([minDelay, warmAssets()]), maxWait]).finally(() => {
      if (cancelled) {
        return;
      }

      window.sessionStorage.setItem(SESSION_KEY, "1");
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <AnimatePresence>
        {loading ? (
          <motion.div
            className="fixed inset-0 z-[140] flex flex-col items-center justify-center bg-eco-dark"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <p className="font-display text-4xl text-primary-foreground">
                Eco <span className="font-bold text-gold">Leaf</span>
              </p>
              <p className="mt-2 font-body text-xs uppercase tracking-[0.3em] text-primary-foreground/50">
                Voices of Brighter
              </p>
            </motion.div>
            <motion.div
              className="mt-8 h-px bg-gold"
              initial={{ width: 0 }}
              animate={{ width: 120 }}
              transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
      {children}
    </>
  );
}
