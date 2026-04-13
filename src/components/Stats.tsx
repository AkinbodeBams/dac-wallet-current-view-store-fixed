"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import Reveal from "./Reveal";

const stats = [
  {
    value: "100%",
    label: "Self-custody",
    description: "Your keys, your crypto. We never access or store your private keys.",
  },
  {
    value: "0",
    label: "Zero personal tracking",
    description: "We don't track or store your personal info, such as IP address.",
  },
  {
    value: "4 Million",
    label: "Active members",
    description: "Set up a new wallet freely join other 4 Million + users worldwide",
  },
];

export default function Stats() {
  return (
    <section className="section-shell px-3 py-20 sm:px-4 lg:px-6">
      <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[40%_60%]">
        <div className="relative hidden h-[400px] items-center justify-center lg:flex">
          <div className="absolute right-[20%] top-0 float-animation">
            <Image src="/images/demo/start-hub-2/3D/patt.svg" alt="" width={90} height={65} aria-hidden="true" />
          </div>
          <div className="absolute left-[10%] top-[10%] float-animation-reverse">
            <Image src="/images/demo/start-hub-2/experience/thumb-6.png" alt="" width={121} height={121} className="rounded-lg" />
          </div>
          <div className="absolute right-[5%] top-[5%] float-animation-slow">
            <Image src="/images/demo/start-hub-2/experience/Group-30499@2x.png" alt="" width={127} height={127} className="rounded-lg" />
          </div>
          <div className="relative z-10">
            <Image src="/images/demo/start-hub-2/experience/deecfe7e5b08bc77341f2b4318f55340.png" alt="" width={213} height={213} className="rounded-lg" />
          </div>
          <div className="absolute bottom-[25%] left-[15%] float-animation">
            <Image src="/images/demo/start-hub-2/3D/circle.svg" alt="" width={34} height={34} aria-hidden="true" />
          </div>
        </div>

        <Reveal>
          <div className="glass-card overflow-hidden rounded-[32px]">
            <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {stats.map((stat, index) => (
                <motion.div key={index} whileHover={{ y: -4 }} className="p-8 md:p-10">
                  <h2 className="mb-2 text-4xl font-medium gradient-stat md:text-5xl">{stat.value}</h2>
                  <h6 className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-crazy">{stat.label}</h6>
                  <p className="text-sm leading-7 text-muted">{stat.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
