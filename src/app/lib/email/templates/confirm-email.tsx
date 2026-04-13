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

interface ConfirmEmailProps {
  name: string;
  confirmationLink: string;
}

export function ConfirmEmail({ name, confirmationLink }: ConfirmEmailProps) {
  return (
    <BaseTemplate preview="Confirm your email address for DAC Wallet">
      <EmailTitle>Confirm your email</EmailTitle>
      <EmailText>
        Hi {name}, welcome to DAC Wallet. Please confirm your email address to finish setting up your account.
      </EmailText>

      <EmailCard>
        <EmailText>Use the button below to verify your email address.</EmailText>
        <EmailButton href={confirmationLink}>Confirm Email</EmailButton>
        <EmailNote>This link expires in 24 hours.</EmailNote>
      </EmailCard>

      <EmailText>If the button does not open, copy and paste this link into your browser:</EmailText>
      <EmailLinkBlock href={confirmationLink} />
      <EmailNote>If you did not create a DAC Wallet account, you can safely ignore this email.</EmailNote>
    </BaseTemplate>
  );
}
