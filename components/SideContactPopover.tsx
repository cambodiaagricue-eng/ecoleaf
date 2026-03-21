"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 11.5a8 8 0 0 1-11.8 7l-4.2 1 1.1-4A8 8 0 1 1 20 11.5Z" />
      <path d="M9.5 8.8c.2-.4.4-.4.7-.4h.6c.2 0 .4 0 .5.4l.5 1.3c.1.3.1.5-.1.8l-.4.5c-.1.1-.2.3 0 .5.3.7.9 1.4 1.6 1.8.2.1.4.1.5 0l.5-.5c.2-.2.4-.2.7-.1l1.3.6c.3.1.4.2.4.5v.6c0 .3 0 .5-.4.7-.4.2-1 .3-1.6.2-1-.2-2.3-.8-3.6-2.1-1.2-1.2-1.9-2.5-2.1-3.6-.1-.6 0-1.2.2-1.6Z" />
    </svg>
  );
}

function TelegramIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 4 3.8 10.6c-.8.3-.8 1.4 0 1.6l4.4 1.3 1.7 5c.2.7 1.1.8 1.5.3l2.5-3 4.4 3.2c.5.4 1.2.1 1.3-.5L21 4Z" />
      <path d="m8.2 13.5 9.9-7.1" />
    </svg>
  );
}

const contactLinks = [
  {
    href: "https://wa.me/15106009124",
    label: "WhatsApp",
    sublabel: "+1 510 600 9124",
    Icon: WhatsAppIcon,
    accent: "bg-emerald-100 text-emerald-700",
  },
  {
    href: "https://t.me/+15106009124",
    label: "Telegram",
    sublabel: "+1 510 600 9124",
    Icon: TelegramIcon,
    accent: "bg-sky-100 text-sky-700",
  },
];

export default function SideContactPopover() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <motion.aside
      className="fixed right-4 top-1/2 z-[45] -translate-y-1/2"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1], delay: 0.4 }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <div className="flex items-center justify-end gap-3">
        <motion.div
          animate={{
            opacity: open ? 1 : 0,
            x: open ? 0 : 16,
            pointerEvents: open ? "auto" : "none",
          }}
          transition={{ duration: 0.24, ease: [0.4, 0, 0.2, 1] }}
          className="hidden w-72 rounded-[1.4rem] border border-white/60 bg-white/92 p-3 shadow-[0_26px_70px_-46px_rgba(18,42,32,0.38)] backdrop-blur-md md:block"
        >
          <p className="px-2 pb-2 font-body text-[0.65rem] uppercase tracking-[0.28em] text-gold">
            {t("Direct Contact")}
          </p>
          <div className="space-y-2">
            {contactLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-[1.1rem] px-3 py-3 transition hover:bg-card"
              >
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${item.accent}`}>
                  <item.Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-body text-sm font-semibold text-foreground">{item.label}</p>
                  <p className="font-body text-xs text-muted-foreground">{item.sublabel}</p>
                </div>
              </a>
            ))}
          </div>
        </motion.div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/30 bg-[linear-gradient(180deg,hsl(var(--background))_0%,#f4ede0_100%)] text-eco-green shadow-[0_20px_45px_-28px_rgba(18,42,32,0.45)] transition hover:scale-[1.03]"
            aria-label={t("Open contact popover")}
          >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-6 w-6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 6h16" />
            <path d="M4 12h16" />
            <path d="M4 18h10" />
          </svg>
        </button>
      </div>

      <div className="mt-3 flex flex-col items-end gap-2 md:hidden">
        {contactLinks.map((item) => (
          <a
            key={item.label}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex h-12 w-12 items-center justify-center rounded-full shadow-[0_18px_40px_-28px_rgba(18,42,32,0.45)] ${item.accent}`}
            aria-label={item.label}
            title={item.label}
          >
            <item.Icon className="h-5 w-5" />
          </a>
        ))}
      </div>
    </motion.aside>
  );
}
