import React from "react";
import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Section,
  Text,
  Link,
  Hr,
} from "@react-email/components";
import envStore from "@/app/envStore/store";

interface BaseTemplateProps {
  children: React.ReactNode;
  preview?: string;
}

const siteUrl =
  envStore.NEXTAUTH_URL?.replace(/\/+$/, "") ||
  envStore.DOMAIN?.replace(/\/+$/, "") ||
  "https://example.com";

export function BaseTemplate({ children, preview }: BaseTemplateProps) {
  const currentYear = new Date().getFullYear();

  return (
    <Html>
      <Head />
      {preview ? <Preview>{preview}</Preview> : null}
      <Body style={main}>
        <Container style={container}>
          <Section style={content}>{children}</Section>

          <Hr style={divider} />

          <Section>
            <Text style={footerText}>
              Need help?{" "}
              <Link href={`${siteUrl}/`} style={link}>
                Visit support
              </Link>
            </Text>
            <Text style={footerMuted}>
              © {currentYear} DAC Wallet. This is an automated email, so replies
              are not monitored.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function EmailTitle({ children }: { children: React.ReactNode }) {
  return <Text style={title}>{children}</Text>;
}

export function EmailText({ children }: { children: React.ReactNode }) {
  return <Text style={bodyText}>{children}</Text>;
}

export function EmailButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Section style={centeredSection}>
      <Link href={href} style={buttonLink}>
        {children}
      </Link>
    </Section>
  );
}

export function EmailCard({ children }: { children: React.ReactNode }) {
  return <Section style={card}>{children}</Section>;
}

export function EmailNote({ children }: { children: React.ReactNode }) {
  return <Text style={note}>{children}</Text>;
}

export function EmailLinkBlock({ href }: { href: string }) {
  return <Text style={linkBlock}>{href}</Text>;
}

export const styles = {
  muted: {
    margin: "0",
    fontSize: "13px",
    lineHeight: "20px",
    color: "#64748b",
  },
  listItem: {
    margin: "0 0 8px",
    fontSize: "14px",
    lineHeight: "22px",
    color: "#334155",
  },
  statusPositive: {
    margin: "0",
    fontSize: "14px",
    lineHeight: "22px",
    color: "#166534",
    fontWeight: "700",
  },
  statusNegative: {
    margin: "0",
    fontSize: "14px",
    lineHeight: "22px",
    color: "#991b1b",
    fontWeight: "700",
  },
};

const main = {
  backgroundColor: "#eef2ff",
  margin: "0",
  padding: "32px 16px",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const container = {
  backgroundColor: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "24px",
  margin: "0 auto",
  maxWidth: "600px",
  padding: "32px",
};

const brandSection = {
  marginBottom: "28px",
};

const eyebrow = {
  margin: "0 0 8px",
  color: "#5b5cf0",
  fontSize: "12px",
  lineHeight: "16px",
  fontWeight: "700",
  letterSpacing: "1.6px",
};

const brandName = {
  margin: "0",
  color: "#0f172a",
  fontSize: "20px",
  lineHeight: "28px",
  fontWeight: "700",
};

const content = {
  marginBottom: "8px",
};

const title = {
  margin: "0 0 12px",
  color: "#0f172a",
  fontSize: "28px",
  lineHeight: "36px",
  fontWeight: "700",
};

const bodyText = {
  margin: "0 0 14px",
  color: "#475569",
  fontSize: "15px",
  lineHeight: "24px",
};

const centeredSection = {
  textAlign: "center" as const,
  margin: "24px 0",
};

const buttonLink = {
  display: "inline-block",
  padding: "14px 24px",
  borderRadius: "14px",
  backgroundColor: "#5b5cf0",
  color: "#ffffff",
  textDecoration: "none",
  fontSize: "15px",
  lineHeight: "15px",
  fontWeight: "700",
};

const card = {
  margin: "20px 0",
  padding: "18px 20px",
  backgroundColor: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: "18px",
};

const note = {
  margin: "14px 0 0",
  color: "#64748b",
  fontSize: "13px",
  lineHeight: "20px",
};

const linkBlock = {
  margin: "10px 0 0",
  padding: "12px 14px",
  color: "#334155",
  backgroundColor: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: "14px",
  fontSize: "12px",
  lineHeight: "18px",
  wordBreak: "break-all" as const,
};

const divider = {
  borderColor: "#e2e8f0",
  margin: "28px 0 20px",
};

const footerText = {
  margin: "0 0 8px",
  color: "#475569",
  fontSize: "13px",
  lineHeight: "20px",
};

const footerMuted = {
  margin: "0",
  color: "#94a3b8",
  fontSize: "12px",
  lineHeight: "18px",
};

const link = {
  color: "#5b5cf0",
  textDecoration: "underline",
};
