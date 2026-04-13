import React from "react";
import { Text } from "@react-email/components";
import {
  BaseTemplate,
  EmailCard,
  EmailText,
  EmailTitle,
  styles,
} from "../components/base-template";

interface AdminNewKycSubmittedProps {
  name: string;
  userEmail: string;
  idType: string;
}

export function AdminNewKycSubmitted({
  name,
  userEmail,
  idType,
}: AdminNewKycSubmittedProps) {
  return (
    <BaseTemplate preview="New KYC submission requires review">
      <EmailTitle>New KYC submission</EmailTitle>
      <EmailText>A user has submitted verification documents for review.</EmailText>

      <EmailCard>
        <Text style={styles.listItem as React.CSSProperties}><strong>Name:</strong> {name}</Text>
        <Text style={styles.listItem as React.CSSProperties}><strong>Email:</strong> {userEmail}</Text>
        <Text style={{ ...(styles.listItem as React.CSSProperties), marginBottom: 0 }}><strong>ID type:</strong> {idType}</Text>
      </EmailCard>

      <EmailText>Please review the attached files and update the account status from the admin area.</EmailText>
    </BaseTemplate>
  );
}
