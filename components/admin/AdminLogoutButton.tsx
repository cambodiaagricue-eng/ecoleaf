"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);

    try {
      await fetch("/api/admin/logout", {
        method: "POST",
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/10 px-5 py-3 font-body text-[0.68rem] uppercase tracking-[0.24em] text-primary-foreground transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-70"
    >
      {loading ? "Signing Out..." : "Logout"}
    </button>
  );
}
