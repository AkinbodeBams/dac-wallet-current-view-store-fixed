// lib/email/config.ts
import envStore from "@/app/envStore/store";
import { Resend } from "resend";

export const resend = new Resend(envStore.RESEND_API_KEY);

export interface EmailConfig {
  from: string;
  replyTo?: string;
}

export const emailConfig: EmailConfig = {
  from: `Dac <noreply@${envStore.PRIMARY_DOMAIN}>`,
  replyTo: "support@dac",
};

export const EMAIL_TEMPLATES = {
  WELCOME: "welcome",
  CONFIRM_EMAIL: "confirm-email",
  PASSWORD_RESET: "password-reset",
  PASSWORD_RESET_SUCCESS: "password-reset-success",
} as const;
