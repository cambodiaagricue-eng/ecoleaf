"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function CustomCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if ("ontouchstart" in window) {
      return;
    }

    document.documentElement.classList.add("custom-cursor-active");

    const move = (event: MouseEvent) => {
      setPosition({ x: event.clientX, y: event.clientY });
      setVisible(true);
    };

    const leave = () => setVisible(false);
    const enter = () => setHovering(true);
    const exit = () => setHovering(false);

    const bindHoverEvents = () => {
      const elements = document.querySelectorAll(
        "a, button, [data-cursor-hover], input, textarea, [role='button']",
      );

      elements.forEach((element) => {
        element.removeEventListener("mouseenter", enter);
        element.removeEventListener("mouseleave", exit);
        element.addEventListener("mouseenter", enter);
        element.addEventListener("mouseleave", exit);
      });
    };

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseleave", leave);
    bindHoverEvents();

    const observer = new MutationObserver(bindHoverEvents);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseleave", leave);
      observer.disconnect();

      document
        .querySelectorAll("a, button, [data-cursor-hover], input, textarea, [role='button']")
        .forEach((element) => {
          element.removeEventListener("mouseenter", enter);
          element.removeEventListener("mouseleave", exit);
        });
    };
  }, []);

  if (typeof window !== "undefined" && "ontouchstart" in window) {
    return null;
  }

  return (
    <>
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[9999] rounded-full border-2 border-gold"
        animate={{
          x: position.x - (hovering ? 20 : 5),
          y: position.y - (hovering ? 20 : 5),
          width: hovering ? 40 : 10,
          height: hovering ? 40 : 10,
          opacity: visible ? 1 : 0,
        }}
        transition={{ type: "spring", stiffness: 500, damping: 28, mass: 0.5 }}
      />
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-1 w-1 rounded-full bg-gold"
        animate={{
          x: position.x - 2,
          y: position.y - 2,
          opacity: visible ? 1 : 0,
        }}
        transition={{ type: "spring", stiffness: 2000, damping: 50 }}
      />
    </>
  );
}
