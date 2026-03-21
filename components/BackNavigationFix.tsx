"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

function resetDocumentState() {
  document.body.style.overflow = "";
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.width = "";
  document.body.style.left = "";
  document.body.style.right = "";
  delete document.body.dataset.lockedTop;
}

export default function BackNavigationFix() {
  const pathname = usePathname();

  useEffect(() => {
    resetDocumentState();
  }, [pathname]);

  useEffect(() => {
    const handlePageShow = () => {
      resetDocumentState();
    };

    const handlePopState = () => {
      window.requestAnimationFrame(() => {
        resetDocumentState();
      });
    };

    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return null;
}
