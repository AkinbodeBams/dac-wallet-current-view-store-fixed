import LoginPage from "@/components/auth/LoginPage";
import { Suspense } from "react";

export const metadata = {
  title: "Login - Digital Assets Coins",
};

export default function Login() {
  return (
    <Suspense fallback={<div className="auth-card">Loading...</div>}>
      <LoginPage />
    </Suspense>
  );
}
