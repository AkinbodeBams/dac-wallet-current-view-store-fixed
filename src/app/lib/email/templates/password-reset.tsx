import React from "react";
import {
  BaseTemplate,
  EmailButton,
  EmailCard,
  EmailLinkBlock,
  EmailNote,
  EmailText,
  EmailTitle,
} from "../components/base-template";

interface PasswordResetProps {
  name?: string;
  resetLink: string;
}

export function PasswordReset({ name = "there", resetLink }: PasswordResetProps) {
  return (
    <BaseTemplate preview="Reset your DAC Wallet password">
      <EmailTitle>Reset your password</EmailTitle>
      <EmailText>
        Hi {name}, we received a request to reset your DAC Wallet password.
      </EmailText>
      <EmailText>
        To continue, use the secure link below to choose a new password.
      </EmailText>

      <EmailCard>
        <EmailButton href={resetLink}>Create New Password</EmailButton>
        <EmailNote>This reset link expires in 1 hour.</EmailNote>
      </EmailCard>

      <EmailText>If the button does not work, copy and paste this link into your browser:</EmailText>
      <EmailLinkBlock href={resetLink} />
      <EmailNote>If you did not request a password reset, you can ignore this email.</EmailNote>
    </BaseTemplate>
  );
}
