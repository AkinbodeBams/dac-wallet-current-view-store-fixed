import Link from "next/link";

export const metadata = {
  title: "Import or Recover Wallet - Digital Assets Coins",
};

export default function RecoverPage() {
  return (
    <div className="auth-card">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold text-crazy">Import or Recover Wallet</h1>
      </div>
      <form className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium text-muted">
            Type or paste your 12, 18 or 24 secret phrase or seed phrase below to import or recover your wallet
          </label>
          <textarea rows={4} className="w-full resize-none rounded-2xl border border-theme bg-background/60 px-4 py-3 text-sm outline-none transition-all focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20" placeholder="Enter your secret phrase..." />
        </div>
        <button type="submit" className="w-full rounded-2xl bg-[var(--primary)] py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-dark)]">
          Next
        </button>
      </form>
      <div className="mt-6 text-center text-sm">
        <p className="text-muted">
          <Link href="/auth/login" className="font-medium text-[var(--primary)] hover:underline">Login</Link> or <Link href="/auth/register" className="font-medium text-[var(--primary)] hover:underline">Register</Link>
        </p>
      </div>
    </div>
  );
}
