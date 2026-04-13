"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

interface TextRotatorProps {
  words: string[];
  className?: string;
}

export default function TextRotator({
  words,
  className = "",
}: TextRotatorProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % words.length);
    }, 2800);

    return () => window.clearInterval(interval);
  }, [words.length]);

  return (
    <span className={`relative inline-flex min-h-[1.4em] min-w-[12ch] items-center justify-center ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={words[currentIndex]}
          initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -18, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 flex items-center justify-center text-center"
        >
          {words[currentIndex]}
        </motion.span>
      </AnimatePresence>
      <span className="invisible">{words.reduce((a, b) => (a.length > b.length ? a : b), "")}</span>
    </span>
  );
}
