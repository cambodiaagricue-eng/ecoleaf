"use client";

import { useTheme } from "@/components/ThemeProvider";

type ThemeSwitcherProps = {
  variant?: "light" | "dark";
  className?: string;
};

export default function ThemeSwitcher({
  variant = "dark",
  className = "",
}: ThemeSwitcherProps) {
  const { theme, toggleTheme } = useTheme();

  const baseClass =
    variant === "light"
      ? "border-border bg-background/90 text-foreground hover:border-gold"
      : "border-white/15 bg-white/10 text-primary-foreground hover:border-gold/45";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition ${baseClass} ${className}`}
      aria-label={
        theme === "light" ? "Switch to dark mode" : "Switch to light mode"
      }
      data-no-translate
    >
      {theme === "light" ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4.5 w-4.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3v2.5" />
          <path d="M12 18.5V21" />
          <path d="M4.22 4.22 6 6" />
          <path d="m18 18 1.78 1.78" />
          <path d="M3 12h2.5" />
          <path d="M18.5 12H21" />
          <path d="M4.22 19.78 6 18" />
          <path d="M18 6l1.78-1.78" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4.5 w-4.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 12.8A9 9 0 1 1 11.2 3c-.1.5-.2 1.1-.2 1.7a7.5 7.5 0 0 0 8.3 8.3c.6 0 1.2-.1 1.7-.2Z" />
        </svg>
      )}
    </button>
  );
}
