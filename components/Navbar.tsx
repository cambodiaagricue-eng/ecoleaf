"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/components/LanguageProvider";

const navLinks = [
  { label: "Residences", href: "#residences" },
  { label: "Amenities", href: "#amenities" },
  { label: "Master Plan", href: "#masterplan" },
  { label: "Investor", href: "#investor-update" },
  { label: "Gallery", href: "#gallery" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);

      const sections = navLinks.map((link) => link.href.slice(1));
      for (const id of [...sections].reverse()) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= 160) {
          setActive(id);
          return;
        }
      }
      setActive("");
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onScroll);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) {
      const lockedTop = document.body.dataset.lockedTop;
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      document.body.style.left = "";
      document.body.style.right = "";

      if (lockedTop) {
        window.scrollTo(0, Math.abs(Number(lockedTop)));
        delete document.body.dataset.lockedTop;
      }

      return;
    }

    const scrollY = window.scrollY;
    document.body.dataset.lockedTop = String(-scrollY);
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `${-scrollY}px`;
    document.body.style.width = "100%";
    document.body.style.left = "0";
    document.body.style.right = "0";

    return () => {
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      document.body.style.left = "";
      document.body.style.right = "";
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <motion.nav
      className={`fixed left-0 right-0 top-0 z-[80] overflow-x-clip transition-all duration-500 ${
        scrolled ? "glass-nav py-3 shadow-sm" : "bg-transparent py-6"
      }`}
      style={{ top: "var(--top-banner-offset, 0px)" }}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="container flex items-center justify-between px-6">
        <a href="#" className="flex items-center gap-2" aria-label="Scroll to top">
          <span
            className="font-display text-xl tracking-widest"
            style={{ color: scrolled ? "hsl(150 40% 22%)" : "white" }}
          >
            Eco <span className="font-bold text-gold">Leaf</span>
          </span>
        </a>

        <div className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`underline-anim font-body text-sm uppercase tracking-wider transition-colors duration-300 ${
                active === link.href.slice(1)
                  ? "text-gold"
                  : scrolled
                    ? "text-foreground/70 hover:text-foreground"
                    : "text-primary-foreground/70 hover:text-primary-foreground"
              }`}
            >
              {t(link.label)}
            </a>
          ))}
          <LanguageSwitcher variant={scrolled ? "light" : "dark"} />
        </div>

        <a
          href="tel:+85523888862"
          className="hidden font-body text-xs tracking-wider transition-colors duration-300 lg:block"
          style={{ color: scrolled ? "hsl(43 80% 50%)" : "hsl(43 60% 70%)" }}
        >
          (855) 23 888 862
        </a>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition md:hidden ${
            scrolled
              ? "border-border bg-background text-foreground"
              : "border-white/20 bg-white/10 text-primary-foreground backdrop-blur-sm"
          }`}
          aria-label="Open navigation menu"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 7h16" />
            <path d="M4 12h16" />
            <path d="M4 17h12" />
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            className="fixed inset-0 z-[90] overflow-x-hidden overflow-y-auto overscroll-contain bg-[linear-gradient(180deg,hsl(var(--eco-green))_0%,hsl(var(--eco-dark))_100%)] text-primary-foreground md:hidden [webkit-overflow-scrolling:touch]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="absolute left-[-4rem] top-10 h-44 w-44 rounded-full bg-gold/12 blur-3xl" />
            <div className="absolute right-[-5rem] bottom-10 h-56 w-56 rounded-full bg-emerald-200/10 blur-3xl" />

            <div className="container relative flex min-h-[100dvh] flex-col px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
              <div className="flex items-center justify-between">
                <a href="#" onClick={closeMenu} className="flex items-center gap-2" aria-label="Scroll to top">
                  <span className="font-display text-2xl tracking-[0.18em] text-primary-foreground">
                    Eco <span className="font-bold text-gold">Leaf</span>
                  </span>
                </a>

                <button
                  type="button"
                  onClick={closeMenu}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-primary-foreground backdrop-blur-sm"
                  aria-label="Close navigation menu"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 6 18 18" />
                    <path d="M18 6 6 18" />
                  </svg>
                </button>
              </div>

              <div className="mt-12 h-px w-full bg-gradient-to-r from-transparent via-gold/55 to-transparent" />

              <div className="mt-6 flex justify-start">
                <LanguageSwitcher />
              </div>

              <div className="mt-10 flex flex-1 flex-col justify-center gap-4">
                {navLinks.map((link, index) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className={`flex touch-manipulation items-center justify-between rounded-[1.4rem] border px-5 py-5 text-left transition ${
                      active === link.href.slice(1)
                        ? "border-gold/40 bg-gold/10 text-gold"
                        : "border-white/10 bg-white/5 text-primary-foreground"
                    }`}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ delay: 0.05 * index, duration: 0.24 }}
                  >
                    <div>
                      <p className="font-display text-2xl">{t(link.label)}</p>
                      <p className="mt-1 font-body text-[0.65rem] uppercase tracking-[0.28em] text-primary-foreground/45">
                        {t("Explore Section")}
                      </p>
                    </div>
                    <span className="text-gold">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-5 w-5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M7 17 17 7" />
                        <path d="M9 7h8v8" />
                      </svg>
                    </span>
                  </motion.a>
                ))}
              </div>

              <div className="mt-8 rounded-[1.5rem] border border-white/10 bg-white/6 p-5 backdrop-blur-sm">
                <p className="font-body text-[0.65rem] uppercase tracking-[0.3em] text-gold">
                  {t("Direct Contact")}
                </p>
                <a
                  href="tel:+85523888862"
                  className="mt-3 block font-display text-2xl text-primary-foreground"
                >
                  (855) 23 888 862
                </a>
                <p className="mt-3 font-body text-sm leading-7 text-primary-foreground/62">
                  {t(
                    "Private inquiries, guided walkthroughs, and investor conversations.",
                  )}
                </p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.nav>
  );
}
