"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import TextRotator from "./TextRotator";
import Reveal from "./Reveal";

const featureRotatorWords = [
  "secure your assets",
  "recover lost funds",
  "fast / low - no fee transactions",
  "recover lost wallets",
  "spend and save",
  "easy interface",
  "live market insights",
  "digital asset management",
  "crypto robo-advisor",
];

const features = [
  {
    title: "Secured Multi-Chain Crypto Wallet",
    description:
      "Experience advanced encryption and robust security designed to protect your digital assets at every step. With our privacy-first approach, you remain in full control of your data and assets — always. We secure your wallet, but we never have access to your funds, private keys, or recovery phrases. Only you hold the keys to your digital wealth.",
    image: "/images/custom/multi-coin-wallet.png",
    imageWidth: 130,
    badge: null,
  },
  {
    title: "Crypto Robo-Advisor and Investment Tracker",
    description:
      "Our artificial intelligence powered cryptocurrency robo-advisor for smart investment decisions to build wealth and get useful insights and market trends. Our advanced algorithms analyze market trends, assess risk factors, and provide tailored investment strategies to optimize your cryptocurrency portfolio for maximum returns.",
    image: "/images/custom/tracker.png",
    imageWidth: 175,
    badge: "A.I Powered",
  },
  {
    title: "Assets/Wallet Revelation & Recovery",
    description:
      "Our Revelation services takes advantage of big data coupled with AI to find crypto assets that belongs to you and help recover your lost or unknown crypto assets for both external and internal wallets. In the unfortunate event of loss of funds or wallet access issues, our expert team offers professional fund and wallet recovery services.",
    image: "/images/custom/revelation.png",
    imageWidth: 160,
    badge: null,
  },
];

export default function Features() {
  return (
    <section
      id="about"
      className="section-shell relative bg-surface-soft px-3 py-20 sm:px-4 lg:px-6"
    >
      <div className="absolute left-0 top-[30%] hidden lg:block float-animation-reverse opacity-70">
        <Image
          src="/images/demo/start-hub-2/3D/small-cylinder.png"
          alt=""
          width={110}
          height={110}
          aria-hidden="true"
        />
      </div>

      <div className="site-container">
        <Reveal className="mx-auto mb-16 max-w-3xl text-center">
          <div className="mb-4 inline-flex rounded-full border border-theme bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-muted">
            Features &amp; Services
          </div>
          <h2 className="text-3xl font-bold text-crazy md:text-5xl">
            Elevate Your Crypto Experience
          </h2>
          <div className="mt-3 min-h-[64px]">
            <TextRotator
              words={featureRotatorWords}
              className="gradient-text-rotator text-2xl font-bold capitalize md:text-4xl"
            />
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted">
            Your trusted partner for secure crypto wallets, digital asset
            management, robo-advisory, and recovery solutions. With DAC Wallet,
            security comes first — wealth building follows naturally.
          </p>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.1}>
              <motion.div
                whileHover={{ y: -8 }}
                className="glass-card group relative flex h-full flex-col items-center rounded-[28px] p-8 text-center"
              >
                {feature.badge && (
                  <span className="absolute right-5 top-5 rounded-full bg-[var(--primary)]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
                    {feature.badge}
                  </span>
                )}
                <div className="mb-8 flex h-44 items-center justify-center">
                  <Image
                    src={feature.image}
                    alt={feature.title}
                    width={feature.imageWidth}
                    height={feature.imageWidth}
                    className="h-auto transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="mb-4 text-xl font-bold text-crazy">
                  {feature.title}
                </h3>
                <p className="text-sm leading-7 text-muted">
                  {feature.description}
                </p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
