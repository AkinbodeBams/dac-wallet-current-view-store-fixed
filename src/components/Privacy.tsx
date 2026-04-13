"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import Reveal from "./Reveal";

export default function Privacy() {
  return (
    <section className="section-shell relative -mt-4 px-3 py-20 sm:px-4 lg:px-6">
      <div className="mx-auto grid max-w-7xl items-end gap-12 md:grid-cols-2">
        <Reveal x={-30} className="md:pr-12">
          <div className="glass-card rounded-[32px] p-8 md:p-10">
            <p className="text-2xl font-medium leading-relaxed text-crazy md:text-[30px] md:leading-[1.4]">
              We prioritize your right to privacy, using data responsibly to
              enhance your experience.
            </p>
          </div>
        </Reveal>

        <Reveal x={30} className="relative flex flex-col items-center">
          <div className="float-animation mb-4">
            <Image
              src="/images/demo/start-hub-2/3D/Group-35760.png"
              alt="3D Shape"
              width={300}
              height={400}
              className="h-auto w-64 md:w-[300px]"
            />
          </div>
          <motion.div
            whileHover={{ y: -6 }}
            className="glass-card relative z-10 -mt-20 w-[320px] rounded-[28px] bg-cover bg-center p-6 md:w-[350px]"
            style={{
              backgroundImage: "url('/images/demo/start-hub-2/bg/bg.jpg')",
            }}
          >
            <h5 className="mb-2 text-lg font-medium text-black ">
              We respect your privacy.
            </h5>
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)] transition-all hover:gap-3"
            >
              Register Now
              <ArrowRight size={14} />
            </Link>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}
