"use client";

import type { ReactNode } from "react";

import { useCopilotRuntimeStatus } from "@/app/copilot-provider";
import { MailCopilotPanel } from "@/components/mail/mail-copilot-panel";
import { MailNavigation } from "@/components/mail/mail-navigation";

type MailShellProps = {
  children: ReactNode;
};

export const MailShell = ({ children }: MailShellProps) => {
  const { enabled, ready } = useCopilotRuntimeStatus();
  const copilotEnabled = enabled && ready;

  return (
    <MailCopilotPanel enabled={copilotEnabled}>
      <div className="min-h-screen bg-veil">
        <div className="grid min-h-screen grid-cols-[72px_minmax(0,1fr)]">
          <MailNavigation />
          <main className="relative flex min-h-screen flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-8 lg:px-12">
              {children}
            </div>
          </main>
        </div>
      </div>
    </MailCopilotPanel>
  );
};
