"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import Reveal from "./Reveal";

export default function Earnings() {
  return (
    <section id="earning" className="section-shell relative px-3 py-20 sm:px-4 lg:px-6">
      <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
        <Reveal x={-30}>
          <motion.div whileHover={{ y: -6 }} className="glass-card rounded-[32px] p-6 md:p-8">
            <div className="relative perspective-[1000px] overflow-hidden rounded-[28px]">
              <Image src="/images/custom/earn.png" alt="Earn crypto rewards" width={995} height={822} className="h-auto w-full transition-transform duration-700 hover:scale-[1.03]" />
            </div>
          </motion.div>
        </Reveal>

        <Reveal x={30}>
          <span className="mb-5 inline-block rounded-full bg-green-500/10 px-4 py-1.5 text-sm font-medium text-green-600 dark:text-green-400">
            Earnings &amp; Rewards
          </span>
          <h2 className="mb-5 text-3xl font-medium text-crazy md:text-5xl md:leading-tight">Get the most out of your assets, safely</h2>
          <p className="mb-6 text-base leading-8 text-muted">
            Earn cryptocurrencies and get rewards right in your wallet. With our reward programs you can earn any amount of reward for participating in various events or for just being a member. Events include Stacking, Lockup programs, DeFi Loans and more. We offer simpler reward structure, higher allocation limit, and greater rewards.
          </p>
          <Link href="/auth/register" className="inline-flex items-center gap-2 font-semibold text-green-500 transition-all hover:gap-3">
            Start Earning
            <ArrowRight size={18} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
