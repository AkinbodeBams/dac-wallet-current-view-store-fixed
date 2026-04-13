"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import TextRotator from "./TextRotator";

const heroWords = [
  "Protect your assets",
  "Send & Receive Cryptos",
  "Recover lost assets",
  "Regain lost access",
  "Maximise your profits",
  "Transact like a pro",
  "Talk to a real support",
  "Get live markets updates",
];

const heroCoins = [
  { src: "/images/coins/btc.svg", alt: "Bitcoin" },
  { src: "/images/coins/eth.svg", alt: "Ethereum" },
  { src: "/images/coins/usdt.svg", alt: "USDT" },
  { src: "/images/coins/bnb.svg", alt: "BNB" },
  { src: "/images/coins/sol.svg", alt: "Solana" },
];

export default function Hero() {
  return (
    <section id="banner" className="gradient-hero section-shell relative overflow-hidden px-3 pb-28 pt-20 sm:px-4 md:pb-36 md:pt-24 lg:px-6">
      <div className="absolute left-[5%] top-[14%] hidden opacity-80 md:block float-animation">
        <Image src="/images/custom/coin1.png" alt="Coin" width={90} height={90} style={{ width: "auto", height: "auto" }} />
      </div>
      <div className="absolute left-[2%] top-[30%] opacity-80 float-animation-reverse">
        <Image src="/images/custom/coin2.png" alt="Coin" width={110} height={150} style={{ width: "auto", height: "auto" }} />
      </div>
      <div className="absolute right-[8%] top-[12%] hidden opacity-80 md:block float-animation-slow">
        <Image src="/images/custom/coin3.png" alt="Coin" width={87} height={100} style={{ width: "auto", height: "auto" }} />
      </div>
      <div className="absolute right-[3%] top-[48%] opacity-80 float-animation">
        <Image src="/images/custom/coin4.png" alt="Coin" width={80} height={90} style={{ width: "auto", height: "auto" }} />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08),transparent_32%)]" />
      <div className="absolute bottom-0 left-0 w-full opacity-90 dark:opacity-20">
        <Image src="/images/svgs2/svg_9.svg" alt="" width={1440} height={461} className="h-auto w-full dark:brightness-75" aria-hidden="true" />
      </div>
      <div className="hero-bottom-fade" />

      <div className="site-container relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-[980px] text-center"
        >
          <div className="mb-6 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-white/80 backdrop-blur-md">
            Digital asset management platform
          </div>

          <h1 className="mb-5 text-4xl font-semibold leading-tight text-white sm:text-5xl md:text-6xl lg:text-[72px] lg:leading-[1.05]">
            <span>With DAC You Can</span>
            <br className="hidden sm:block" />
            <TextRotator words={heroWords} className="text-white" />
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-base font-medium leading-8 text-white/78 sm:text-lg md:text-xl">
            Step into the future of finance with DAC Wallet — your gateway to Web3, modern wealth building, and financial freedom.
          </p>

          <div className="mb-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/auth/register" className="inline-flex items-center justify-center rounded-full bg-white px-7 py-4 text-sm font-semibold tracking-[0.2em] text-slate-950 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
              Get Started Now !
            </Link>
          </div>

          <div className="flex items-center justify-center gap-4 text-white/80">
            <Image src="/images/custom/shape.svg" alt="" width={50} height={10} aria-hidden="true" />
            <p className="text-sm font-light">Try for free. No credit card required.</p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mx-auto mt-12 flex max-w-xl items-center justify-between gap-4 rounded-[28px] border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-xl"
          >
            {heroCoins.map((coin) => (
              <div key={coin.alt} className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/10 transition-all duration-300 hover:-translate-y-1 hover:bg-white/20">
                <Image src={coin.src} alt={coin.alt} width={35} height={35} />
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
