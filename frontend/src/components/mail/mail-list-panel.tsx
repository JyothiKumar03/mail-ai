"use client";

import { Inbox } from "lucide-react";

import { MailEmptyState } from "@/components/mail/mail-empty-state";
import { MailListItem } from "@/components/mail/mail-list-item";
import { useMailData } from "@/components/mail/mail-data-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export const MailListPanel = () => {
  const { mails, isLoading, error, selectedId, setSelectedId } = useMailData();

  if (isLoading) {
    return (
      <Card className="flex min-h-[520px] flex-col">
        <CardHeader>
          <CardTitle>Loading mail...</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Syncing the latest messages.
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <MailEmptyState
        title="Unable to load mail"
        description="Check the account details and try again."
        icon={<Inbox className="h-6 w-6" />}
      />
    );
  }

  if (mails.length === 0) {
    return (
      <MailEmptyState
        title="No mail found"
        description="Connect a mailbox to start syncing messages."
        icon={<Inbox className="h-6 w-6" />}
      />
    );
  }

  return (
    <Card className="flex min-h-[520px] flex-col overflow-hidden">
      <CardHeader>
        <CardTitle className="font-display text-xl">Latest mail</CardTitle>
      </CardHeader>
      <Separator />
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full max-h-[640px]">
          <div className="space-y-3 p-4">
            {mails.map((mail) => (
              <MailListItem
                key={mail.id}
                mail={mail}
                isActive={mail.id === selectedId}
                onSelect={() => setSelectedId(mail.id)}
              />
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
