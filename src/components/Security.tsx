"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import Reveal from "./Reveal";

const securityCards = [
  {
    icon: "/images/icon/svg/fi/audit.svg",
    title: "Self-Custody Security",
    description:
      "With our advanced self-custody architecture, your private keys remain exclusively under your control, ensuring maximum asset ownership and security.",
  },
  {
    icon: "/images/icon/svg/fi/encrypt.svg",
    title: "Advanced Encryption",
    description:
      "State-of-the-art encryption protocols protect your wallet, sensitive data, and transactions against unauthorized access and cyber threats.",
  },
  {
    icon: "/images/icon/svg/fi/cctv.svg",
    title: "Constant Monitoring",
    description:
      "We continuously monitor for suspicious behavior, threats, and vulnerabilities, taking proactive steps to safeguard your digital assets around the clock.",
  },
  {
    icon: "/images/icon/svg/fi/bug.svg",
    title: "Bug Bounty Program",
    description:
      "We offer an active bug bounty program, inviting security researchers worldwide to help identify and report vulnerabilities, making our platform safer for everyone.",
  },
];

export default function Security() {
  return (
    <section id="services" className="section-shell gradient-services relative px-3 py-20 sm:px-4 lg:px-6">
      <div className="site-container">
        <Reveal className="mx-auto mb-12 max-w-3xl text-center">
          <span className="mb-4 inline-block rounded-full bg-surface px-4 py-2 text-[11px] font-bold uppercase tracking-[0.25em] text-muted border border-theme">
            Our Super Power
          </span>
          <h2 className="text-3xl font-bold text-crazy md:text-5xl">Security our priority, It is our first language</h2>
        </Reveal>

        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
          {securityCards.map((card, index) => (
            <Reveal key={card.title} delay={index * 0.08}>
              <motion.div whileHover={{ y: -8 }} className="glass-card group relative flex h-full gap-5 rounded-[28px] p-8 transition-colors duration-300 hover:border-[color:var(--primary)]/40 hover:bg-[color:color-mix(in_srgb,var(--primary)_12%,var(--surface))] dark:hover:bg-[color:color-mix(in_srgb,var(--primary)_16%,var(--surface))]">
                {index === 3 && (
                  <div className="absolute right-5 top-5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                    Participate
                  </div>
                )}
                <div className="mt-1 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)]/10 transition-colors duration-300 group-hover:bg-[var(--primary)] group-hover:text-white">
                  <Image src={card.icon} alt={card.title} width={34} height={34} className="transition duration-300 dark:brightness-110 group-hover:brightness-0 group-hover:invert" />
                </div>
                <div>
                  <h3 className="mb-3 text-xl font-medium text-crazy transition-colors duration-300 group-hover:text-[var(--primary)]">{card.title}</h3>
                  <p className="text-sm leading-7 text-muted">{card.description}</p>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
