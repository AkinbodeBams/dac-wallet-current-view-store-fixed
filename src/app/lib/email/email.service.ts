// lib/email/email.service.ts
import { resend, emailConfig, EMAIL_TEMPLATES } from "./config";
import { AdminNewKycSubmitted } from "./templates/admin-kyc";
import { ConfirmEmail } from "./templates/confirm-email";
import { KycStatusUpdated } from "./templates/kyc-status-updated";
import { PasswordReset } from "./templates/password-reset";
import { PasswordResetSuccess } from "./templates/password-reset-success";
import { WelcomeEmail } from "./templates/welcome";

export interface EmailOptions {
  to: string;
  subject: string;
  react: React.ReactElement;
  attachments?: {
    filename: string;
    content: Buffer;
  }[];
}

export class EmailService {
  static async sendEmail(options: EmailOptions) {
    console.log(options);

    try {
      const { data, error } = await resend.emails.send({
        from: emailConfig.from,
        to: options.to,
        subject: options.subject,
        react: options.react,
        attachments: options.attachments,
      });

      if (error) {
        console.error("Email sending error:", error);
      }

      return data;
    } catch (error) {
      console.error("Failed to send email:", error);
    }
  }

  static async sendWelcomeEmail(to: string, name: string) {
    return await this.sendEmail({
      to,
      subject: "Welcome to DAC Wallet",
      react: WelcomeEmail({ name }),
    });
  }

  static async sendConfirmEmail(to: string, confirmationLink: string) {
    return await this.sendEmail({
      to,
      subject: "Confirm your email - DAC Wallet",
      react: ConfirmEmail({ name: to, confirmationLink }),
    });
  }

  static async sendPasswordResetEmail(
    to: string,
    name: string,
    resetLink: string,
  ) {
    return await this.sendEmail({
      to,
      subject: "Reset your password - DAC Wallet",
      react: PasswordReset({ name, resetLink }),
    });
  }

  static async sendPasswordResetSuccessEmail(to: string, name: string) {
    return await this.sendEmail({
      to,
      subject: "Password changed - DAC Wallet",
      react: PasswordResetSuccess({ name }),
    });
  }
  static async sendVerifiedAccountToAdmin(
    to: string,
    name: string,
    userEmail: string,
    idType: string,
    attachments?: {
      filename: string;
      content: Buffer;
    }[],
  ) {
    return await this.sendEmail({
      to,
      subject: "New KYC Submitted",
      react: AdminNewKycSubmitted({ name, userEmail, idType }),
      attachments, // ✅ KYC files here
    });
  }
  static async sendKycStatusUpdatedEmail(
    to: string,
    name: string,
    status: "verified" | "canceled" | "failed",
  ) {
    return this.sendEmail({
      to,
      subject:
        status === "verified"
          ? "Your KYC Verification Was Successful 🎉"
          : "Your KYC Verification Update",
      react: KycStatusUpdated({ name, status }),
    });
  }
}
