import { motion } from "framer-motion";
import type { MouseEvent, ReactNode } from "react";
import { useRef, useState } from "react";

type ParallaxTiltCardProps = {
  children: ReactNode;
  className?: string;
};

export default function ParallaxTiltCard({
  children,
  className = "",
}: ParallaxTiltCardProps) {
  const reference = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!reference.current) {
      return;
    }

    const rect = reference.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    setTilt({ x: y * -8, y: x * 8 });
  };

  return (
    <motion.div
      ref={reference}
      className={`card-lift ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      animate={{ rotateX: tilt.x, rotateY: tilt.y }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      style={{ perspective: 1000, transformStyle: "preserve-3d" }}
    >
      {children}
    </motion.div>
  );
}
