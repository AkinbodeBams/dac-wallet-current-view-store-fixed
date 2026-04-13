import React from "react";
import {
  BaseTemplate,
  EmailButton,
  EmailCard,
  EmailNote,
  EmailText,
  EmailTitle,
  styles,
} from "../components/base-template";
import envStore from "@/app/envStore/store";

interface KycStatusUpdatedProps {
  name: string;
  status: "verified" | "canceled" | "failed";
  reason?: string;
}

const appUrl =
  envStore.NEXTAUTH_URL?.replace(/\/+$/, "") || envStore.DOMAIN?.replace(/\/+$/, "") || "";

export function KycStatusUpdated({ name, status, reason }: KycStatusUpdatedProps) {
  const approved = status === "verified";
  const actionHref = approved ? `${appUrl}/wallet` : `${appUrl}/auth/login`;

  return (
    <BaseTemplate preview="Your verification status has been updated">
      <EmailTitle>Verification update</EmailTitle>
      <EmailText>
        Hi {name}, your identity verification status has been updated.
      </EmailText>

      <EmailCard>
        <EmailText>
          <span style={(approved ? styles.statusPositive : styles.statusNegative) as React.CSSProperties}>
            Status: {approved ? "Verified" : "Action needed"}
          </span>
        </EmailText>
        <EmailText>
          {approved
            ? "Your verification was approved successfully."
            : "Your verification was not approved yet. Please review your details and submit again if needed."}
        </EmailText>
        {reason ? <EmailNote>Reason: {reason}</EmailNote> : null}
      </EmailCard>

      <EmailButton href={actionHref}>{approved ? "Open Wallet" : "Review Account"}</EmailButton>
    </BaseTemplate>
  );
}
