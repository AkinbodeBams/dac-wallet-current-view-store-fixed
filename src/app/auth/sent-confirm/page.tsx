// app/auth/sent-confirm/page.tsx
"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Loading from "@/components/Loading";
import ThankYouPage from "@/components/ThankYouPage";
import { parseApiResponse } from "@/lib/http/parse-api-response";

function SentConfirmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const handleResendEmail = async () => {
    try {
      const response = await fetch("/api/auth/send-confirm-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const { data, message } = await parseApiResponse(
        response,
        "Failed to resend confirmation email",
      );

      if (!response.ok) {
        throw new Error(message || `Server error: ${response.status}`);
      }
      console.log("Confirmation email resent successfully:", data);
      return data;
    } catch (error: any) {
      console.error("Resend confirmation email error:", error);
      throw new Error(error.message || "An unexpected error occurred");
    }
  };

  const handleReturnHome = () => {
    router.push("/wallet");
  };

  return (
    <ThankYouPage
      email={email}
      onResendEmail={handleResendEmail}
      onReturnHome={handleReturnHome}
    />
  );
}

export default function SentConfirmPage() {
  return (
    <Suspense fallback={<Loading />}>
      <SentConfirmContent />
    </Suspense>
  );
}
