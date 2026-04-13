"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import Reveal from "./Reveal";

const footerLinks = [
  { label: "Home", href: "#banner" },
  { label: "Features", href: "#about" },
  { label: "Rewards", href: "#earning" },
  { label: "Security", href: "#services" },
  { label: "Support", href: "#contact" },
  { label: "Register", href: "/auth/register" },
  { label: "Login", href: "/auth/login" },
  { label: "Recover", href: "/auth/recover" },
];

export default function Footer() {
  return (
    <footer className="gradient-footer relative px-3 pb-16 pt-48 sm:px-4 lg:px-6">
      <div className="absolute left-0 top-0 w-full rotate-180 pointer-events-none opacity-80">
        <Image
          src="/images/svgs2/svg_45.svg"
          alt=""
          width={1440}
          height={220}
          className="h-auto w-full"
          aria-hidden="true"
        />
      </div>

      <div className="site-container relative z-10">
        <Reveal className="glass-card rounded-[32px] p-8 md:p-10">
          <div className="mb-8 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <Image
                src="/images/logo/logo-full.png"
                alt="Digital Assets Coins"
                width={145}
                height={21}
                className="dark:brightness-110"
              />
            </div>

            <nav className="flex flex-wrap gap-x-6 gap-y-3">
              {footerLinks.map((link) =>
                link.href.startsWith("/") ? (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="text-[10px] font-bold uppercase tracking-[0.24em] text-muted transition-colors hover:text-[var(--primary)]"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    className="text-[10px] font-bold uppercase tracking-[0.24em] text-muted transition-colors hover:text-[var(--primary)]"
                  >
                    {link.label}
                  </a>
                ),
              )}
            </nav>
          </div>

          <hr className="mb-6 border-border" />

          {/* <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <p className="max-w-3xl text-xs leading-relaxed text-muted">
              Our Terms will be applied fully and affect to your use of this
              Website. By using this Website, you agreed to accept all terms and
              conditions written in here. You must not use this Website if you
              disagree with any of these Website Standard Terms and Conditions.
            </p>
          </div> */}
        </Reveal>
      </div>
    </footer>
  );
}
