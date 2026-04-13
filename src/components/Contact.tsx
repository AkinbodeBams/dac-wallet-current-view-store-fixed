"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import Reveal from "./Reveal";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = encodeURIComponent(form.subject || "Support Request");
    const body = encodeURIComponent(
      `Name: ${form.name}
Email: ${form.email}

${form.message}`,
    );
    window.location.href = `mailto:support@digitalassetscoins.com?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact" className="relative z-10 -mb-24 px-3 sm:px-4 lg:px-6">
      <div className="site-container">
        <Reveal className="relative flex items-center justify-center">
          <div className="w-full">
            <div className="glass-card overflow-hidden rounded-[32px] p-6 md:p-8 lg:p-10">
              <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                    <motion.div
                      whileHover={{ y: -4 }}
                      className="rounded-[24px] border border-theme bg-surface-soft/70 p-6"
                    >
                      <h6 className="mb-2 text-sm font-normal text-muted">
                        Email Us
                      </h6>
                      <h3 className="break-words text-lg font-medium text-crazy md:text-xl">
                        support@digitalassetscoins.com
                      </h3>
                    </motion.div>
                    <motion.div
                      whileHover={{ y: -4 }}
                      className="rounded-[24px] border border-theme bg-surface-soft/70 p-6"
                    >
                      <h6 className="mb-2 text-sm font-normal text-muted">
                        Or Submit A Ticket
                      </h6>
                      <p className="text-sm leading-7 text-crazy/80">
                        Login to members area to submit a ticket, sign up if you
                        don&apos;t have an account.
                      </p>
                    </motion.div>
                  </div>

                  <div className="rounded-[28px] border border-theme bg-[linear-gradient(135deg,rgba(99,102,241,0.12),transparent)] p-6">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.24em] text-[var(--primary)]">
                      Support Form
                    </p>
                    <h3 className="text-2xl font-semibold text-crazy">
                      Reach support faster
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-muted">
                      Use the form to prepare your support email with your
                      details already filled in.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="rounded-[28px] border border-theme bg-background/40 p-5 sm:p-6 md:p-7"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-crazy">
                        Name
                      </span>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        className="w-full rounded-2xl border border-theme bg-surface px-4 py-3 text-sm text-foreground outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
                        placeholder="Your full name"
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-crazy">
                        Email
                      </span>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        className="w-full rounded-2xl border border-theme bg-surface px-4 py-3 text-sm text-foreground outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
                        placeholder="you@example.com"
                        required
                      />
                    </label>
                  </div>

                  <label className="mt-4 block">
                    <span className="mb-2 block text-sm font-medium text-crazy">
                      Subject
                    </span>
                    <input
                      type="text"
                      value={form.subject}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          subject: e.target.value,
                        }))
                      }
                      className="w-full rounded-2xl border border-theme bg-surface px-4 py-3 text-sm text-foreground outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
                      placeholder="What do you need help with?"
                      required
                    />
                  </label>

                  <label className="mt-4 block">
                    <span className="mb-2 block text-sm font-medium text-crazy">
                      Message
                    </span>
                    <textarea
                      value={form.message}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          message: e.target.value,
                        }))
                      }
                      className="min-h-[180px] w-full rounded-2xl border border-theme bg-surface px-4 py-3 text-sm text-foreground outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/10"
                      placeholder="Describe your issue"
                      required
                    />
                  </label>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center rounded-full bg-[var(--primary)] px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-white transition hover:-translate-y-0.5 hover:bg-[var(--primary-dark)]"
                    >
                      Send Support Request
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute -right-2 bottom-8 hidden lg:block float-animation">
            <Image
              src="/images/demo/start-hub-2/3D/img.png"
              alt=""
              width={120}
              height={130}
              aria-hidden="true"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
