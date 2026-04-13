"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Reveal from "./Reveal";

export default function CTA() {
  return (
    <section className="section-shell gradient-cta px-3 py-20 sm:px-4 lg:px-6">
      <div className="site-container">
        {/* <Reveal className="mb-12 grid items-center gap-8 md:grid-cols-2">
          <div>
            <span className="mb-4 inline-block rounded-full border border-theme bg-surface px-4 py-2 text-[10px] font-bold uppercase tracking-[0.25em] text-crazy">
              NEWS, TRENDS, INSIGHTS &amp; UPDATES
            </span>
            <h2 className="text-3xl font-medium text-crazy md:text-[40px]">
              Latest
            </h2>
          </div>
          <div>
            <p className="text-lg leading-8 text-muted">
              Read what&apos;s going on in the crypto world and get latest
              trends and insights first.
            </p>
          </div>
        </Reveal> */}

        <Reveal delay={0.1}>
          <div className="glass-card relative mt-8 overflow-hidden rounded-[36px] px-6 py-16 text-center md:px-12 md:py-24">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.16),transparent_40%)]" />
            <div className="relative z-10">
              <h2 className="mb-4 text-3xl font-bold text-crazy md:text-6xl">
                Are You Ready to <br /> Level Up?
              </h2>
              <p className="mb-8 text-lg font-medium text-crazy/80">
                Lets help you get ahead in the crypto world, Register <br />{" "}
                Now, it&apos;s free.
              </p>
              <motion.div
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  href="/auth/register"
                  className="inline-flex items-center rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-5 text-base tracking-[0.2em] text-white shadow-lg transition-all"
                >
                  <span className="animate-bounce">Register</span>
                </Link>
              </motion.div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
