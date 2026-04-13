"use client";

import { motion, type MotionProps } from "framer-motion";
import { useInView } from "react-intersection-observer";
import type { ReactNode } from "react";

interface RevealProps extends MotionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  x?: number;
  threshold?: number;
  once?: boolean;
}

export default function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  x = 0,
  threshold = 0.15,
  once = true,
  ...motionProps
}: RevealProps) {
  const [ref, inView] = useInView({ triggerOnce: once, threshold });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y, x }}
      animate={inView ? { opacity: 1, y: 0, x: 0 } : {}}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay }}
      {...motionProps}
    >
      {children}
    </motion.div>
  );
}
