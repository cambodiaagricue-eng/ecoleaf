"use client";

import { useLanguage, type SiteLanguage } from "@/components/LanguageProvider";

type LanguageSwitcherProps = {
  className?: string;
  variant?: "light" | "dark";
};

const options: Array<{ value: SiteLanguage; label: string }> = [
  { value: "en", label: "EN" },
  { value: "cn", label: "中文" },
  { value: "koh", label: "ខ្មែរ" },
];

export default function LanguageSwitcher({
  className = "",
  variant = "dark",
}: LanguageSwitcherProps) {
  const { language, setLanguage } = useLanguage();
  const containerClass =
    variant === "light"
      ? "border-border bg-background/90"
      : "border-white/15 bg-white/10";
  const inactiveClass =
    variant === "light"
      ? "text-foreground/70 hover:text-foreground"
      : "text-primary-foreground/70 hover:text-primary-foreground";
  const activeClass =
    variant === "light"
      ? "bg-eco-dark text-primary-foreground shadow-sm"
      : "bg-white text-eco-dark shadow-sm";

  return (
    <div
      className={`inline-flex items-center rounded-full border p-1 backdrop-blur-sm ${containerClass} ${className}`}
      data-no-translate
    >
      {options.map((option) => {
        const active = option.value === language;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLanguage(option.value)}
            className={`rounded-full px-3 py-1.5 font-body text-[0.65rem] uppercase tracking-[0.22em] transition ${
              active ? activeClass : inactiveClass
            }`}
            aria-label={`Switch language to ${option.label}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
