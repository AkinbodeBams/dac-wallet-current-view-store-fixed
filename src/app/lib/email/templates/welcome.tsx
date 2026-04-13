import React from "react";
import { Text } from "@react-email/components";
import {
  BaseTemplate,
  EmailCard,
  EmailText,
  EmailTitle,
  styles,
} from "../components/base-template";

interface WelcomeEmailProps {
  name: string;
}

export function WelcomeEmail({ name }: WelcomeEmailProps) {
  return (
    <BaseTemplate preview={`Welcome to DAC Wallet, ${name}`}>
      <EmailTitle>Welcome to DAC Wallet</EmailTitle>
      <EmailText>
        Hi {name}, your account is ready. DAC Wallet gives you a clean and secure place to manage your digital assets.
      </EmailText>

      <EmailCard>
        <EmailText>Here are a few good first steps:</EmailText>
        <TextLike>• Confirm your email address</TextLike>
        <TextLike>• Sign in and review your wallet dashboard</TextLike>
        <TextLike>• Keep your login details private and secure</TextLike>
      </EmailCard>

      <EmailText>
        If you need help getting started, use the support section inside the app.
      </EmailText>
    </BaseTemplate>
  );
}

function TextLike({ children }: { children: React.ReactNode }) {
  return <Text style={styles.listItem as React.CSSProperties}>{children}</Text>;
}
