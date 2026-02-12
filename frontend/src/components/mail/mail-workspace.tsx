"use client";

import { useState } from "react";

import { MailDataProvider } from "@/components/mail/mail-data-provider";
import { MailDetailPanel } from "@/components/mail/mail-detail-panel";
import { MailListPanel } from "@/components/mail/mail-list-panel";
import { MailToolbar } from "@/components/mail/mail-toolbar";

type MailWorkspaceProps = {
  initialSelectedId?: string;
};

const DEFAULT_EMAIL =
  process.env.NEXT_PUBLIC_DEFAULT_MAIL_ACCOUNT?.trim() ?? "";

export const MailWorkspace = ({ initialSelectedId }: MailWorkspaceProps) => {
  const [draftEmail, setDraftEmail] = useState(DEFAULT_EMAIL);
  const [emailAddress, setEmailAddress] = useState(DEFAULT_EMAIL);

  const applyEmail = () => {
    setEmailAddress(draftEmail.trim());
  };

  return (
    <MailDataProvider
      emailAddress={emailAddress || undefined}
      initialSelectedId={initialSelectedId}
      limit={30}
    >
      <div className="space-y-6">
        <MailToolbar
          emailValue={draftEmail}
          onEmailChange={setDraftEmail}
          onApply={applyEmail}
        />
        <div className="grid gap-6 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
          <MailListPanel />
          <MailDetailPanel />
        </div>
      </div>
    </MailDataProvider>
  );
};
