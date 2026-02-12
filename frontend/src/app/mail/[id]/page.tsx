import { MailWorkspace } from "@/components/mail/mail-workspace";

export default function MailDetailPage({
  params
}: {
  params: { id: string };
}) {
  return <MailWorkspace initialSelectedId={params.id} />;
}
