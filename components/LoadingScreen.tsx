"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useLanguage, type SiteLanguage } from "@/components/LanguageProvider";
import { amenities } from "@/data/amenities";
import { masterPlanZones } from "@/data/masterplan";
import { residences } from "@/data/residences";

const SESSION_KEY = "eco-leaf-loader-seen";
const LANGUAGE_PROMPT_SESSION_KEY = "eco-leaf-language-prompt-seen";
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
  const { setLanguage } = useLanguage();
  const [loading, setLoading] = useState<boolean | null>(null);
  const [showLanguagePrompt, setShowLanguagePrompt] = useState(false);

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

      if (
        window.sessionStorage.getItem(LANGUAGE_PROMPT_SESSION_KEY) !== "1"
      ) {
        setShowLanguagePrompt(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLanguageSelect = (language: SiteLanguage) => {
    setLanguage(language);
    window.sessionStorage.setItem(LANGUAGE_PROMPT_SESSION_KEY, "1");
    setShowLanguagePrompt(false);
  };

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
      <AnimatePresence>
        {showLanguagePrompt ? (
          <motion.div
            className="fixed inset-0 z-[145] flex items-center justify-center bg-[rgba(7,20,12,0.72)] p-6 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
          >
            <motion.div
              className="w-full max-w-md rounded-[2rem] border border-white/15 bg-[linear-gradient(180deg,hsl(var(--eco-dark))_0%,hsl(var(--eco-green))_100%)] p-6 text-primary-foreground shadow-[0_30px_90px_-40px_rgba(0,0,0,0.45)] md:p-7"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
            >
              <p className="font-body text-[0.64rem] uppercase tracking-[0.3em] text-gold/90">
                Language
              </p>
              <h2 className="mt-4 font-display text-2xl text-primary-foreground md:text-3xl">
                Choose your language
              </h2>
              <p className="mt-2 font-body text-sm text-primary-foreground/72">
                选择您的语言
              </p>
              <p className="mt-1 font-body text-sm text-primary-foreground/72">
                សូមជ្រើសរើសភាសារបស់អ្នក
              </p>

              <div className="mt-8 grid gap-3">
                <button
                  type="button"
                  onClick={() => handleLanguageSelect("en")}
                  className="rounded-[1.3rem] border border-white/12 bg-white/10 px-5 py-4 text-left transition hover:border-gold/40 hover:bg-white/14"
                >
                  <p className="font-display text-xl text-primary-foreground">
                    English
                  </p>
                  <p className="mt-1 font-body text-xs uppercase tracking-[0.24em] text-primary-foreground/52">
                    Continue in English
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleLanguageSelect("cn")}
                  className="rounded-[1.3rem] border border-white/12 bg-white/10 px-5 py-4 text-left transition hover:border-gold/40 hover:bg-white/14"
                >
                  <p className="font-display text-xl text-primary-foreground">
                    中文
                  </p>
                  <p className="mt-1 font-body text-xs uppercase tracking-[0.24em] text-primary-foreground/52">
                    Simplified Chinese
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleLanguageSelect("koh")}
                  className="rounded-[1.3rem] border border-white/12 bg-white/10 px-5 py-4 text-left transition hover:border-gold/40 hover:bg-white/14"
                >
                  <p className="font-display text-xl text-primary-foreground">
                    ខ្មែរ
                  </p>
                  <p className="mt-1 font-body text-xs uppercase tracking-[0.24em] text-primary-foreground/52">
                    Khmer
                  </p>
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {children}
    </>
  );
}
