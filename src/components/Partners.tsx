"use client";

import Image from "next/image";
import { FC } from "react";
import { motion } from "framer-motion";
import Reveal from "./Reveal";

const Partners: FC = () => {
  const imageNumbers = [1, 2, 3, 4, 5, 6, 7, 8];

  return (
    <section className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="site-container">
        <Reveal>
          <p className="mb-4 text-sm text-muted">
            Our Certified ISOs, Independent Auditors and Security Partners
          </p>
          <div className="glass-card overflow-x-auto rounded-[28px] p-5">
            <div className="flex min-w-max items-center gap-4">
              {imageNumbers.map((num) => (
                <motion.div
                  key={num}
                  whileHover={{ y: -6, scale: 1.03 }}
                  className="flex h-24 w-32 items-center justify-center rounded-3xl border border-theme bg-white/50 p-4 dark:bg-white/5"
                >
                  <Image
                    src={`/images/partners/${num}.png`}
                    alt={`Partner ${num}`}
                    width={100}
                    height={100}
                    className="object-contain"
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default Partners;
