"use client";

import type { ReactNode } from "react";
import { CopilotSidebar } from "@copilotkit/react-ui";

type MailCopilotPanelProps = {
  enabled: boolean;
  children: ReactNode;
};

export const MailCopilotPanel = ({
  enabled,
  children
}: MailCopilotPanelProps) => {
  if (!enabled) {
    return <>{children}</>;
  }

  return (
    <CopilotSidebar
      defaultOpen
      clickOutsideToClose={false}
      instructions="You are Mail AI. Help summarize, extract action items, and draft replies based on the selected email."
      labels={{
        title: "Mail Copilot",
        initial: "Ask me to summarize or draft a reply."
      }}
    >
      {children}
    </CopilotSidebar>
  );
};
