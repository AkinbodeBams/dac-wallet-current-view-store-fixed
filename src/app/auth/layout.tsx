import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_38%)] dark:bg-[radial-gradient(circle_at_top,rgba(124,140,255,0.18),transparent_42%)]" />
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>
      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-3xl p-4"
          >
            <Image
              src="/images/logo/dar-logo.png"
              alt="Digital Assets Coins"
              width={180}
              height={60}
              className="h-auto mx-auto"
            />
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
