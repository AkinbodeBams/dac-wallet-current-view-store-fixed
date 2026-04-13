import React from "react";
import {
  BaseTemplate,
  EmailCard,
  EmailNote,
  EmailText,
  EmailTitle,
  styles,
} from "../components/base-template";

interface PasswordResetSuccessProps {
  name: string;
}

export function PasswordResetSuccess({ name }: PasswordResetSuccessProps) {
  return (
    <BaseTemplate preview="Your password was reset successfully">
      <EmailTitle>Password updated</EmailTitle>
      <EmailText>
        Hi {name}, your DAC Wallet password has been changed successfully.
      </EmailText>

      <EmailCard>
        <EmailText>
          You can now sign in with your new password. If you did not make this change, contact support immediately.
        </EmailText>
        <EmailText>
          <span style={styles.statusPositive}>Status: Successful password reset</span>
        </EmailText>
      </EmailCard>

      <EmailNote>For better account security, use a unique password and review your recent activity.</EmailNote>
    </BaseTemplate>
  );
}
