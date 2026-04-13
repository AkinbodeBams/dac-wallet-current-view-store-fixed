"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

const coins = [
  "btc",
  "eth",
  "usdt",
  "bnb",
  "sol",
  "bal",
  "bnty",
  "elf",
  "gup",
  "gxs",
  "nav",
  "ok",
  "qrl",
  "qtum",
  "sumo",
];

export default function CoinMarquee() {
  return (
    <section className="py-8 overflow-hidden bg-surface-soft">
      <div className="relative">
        <div className="flex coin-marquee">
          {/* Double the coins for seamless loop */}
          {[...coins, ...coins].map((coin, index) => (
            <motion.div
              key={`${coin}-${index}`}
              className="flex-shrink-0 px-4"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <Image
                src={`/images/coins/${coin}.svg`}
                alt={coin.toUpperCase()}
                width={60}
                height={60}
                className="opacity-100 hover:opacity-40 transition-opacity"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
