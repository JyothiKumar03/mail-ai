import type { ReactNode } from "react";

import { MailShell } from "@/components/mail/mail-shell";

export const metadata = {
  title: "Mail | Mail AI",
  description: "Mail workspace"
};

export default function MailLayout({ children }: { children: ReactNode }) {
  return <MailShell>{children}</MailShell>;
}
