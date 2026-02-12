"use client";

import { MailOpen, Reply, Sparkles } from "lucide-react";

import { MailEmptyState } from "@/components/mail/mail-empty-state";
import { useMailData } from "@/components/mail/mail-data-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { formatMailDate, getInitials, getSenderName } from "@/lib/mail";

export const MailDetailPanel = () => {
  const { selectedMail, isLoading } = useMailData();

  if (isLoading) {
    return (
      <Card className="flex min-h-[520px] flex-col">
        <CardHeader>
          <CardTitle>Loading message...</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Preparing the full content.
        </CardContent>
      </Card>
    );
  }

  if (!selectedMail) {
    return (
      <MailEmptyState
        title="Select a message"
        description="Pick a message on the left to see the details."
        icon={<MailOpen className="h-6 w-6" />}
      />
    );
  }

  const senderName = getSenderName(selectedMail.from);

  return (
    <Card className="flex min-h-[520px] flex-col overflow-hidden">
      <CardHeader className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pink-100 text-pink-600 text-sm font-semibold">
              {getInitials(senderName)}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {senderName}
              </p>
              <p className="text-xs text-muted-foreground">
                {selectedMail.from}
              </p>
            </div>
          </div>
          <Badge variant="secondary">{formatMailDate(selectedMail.time)}</Badge>
        </div>
        <CardTitle className="font-display text-2xl text-balance">
          {selectedMail.subject || "Untitled message"}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          To: {selectedMail.to.join(", ") || "Unknown recipient"}
        </p>
      </CardHeader>
      <Separator />
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full max-h-[360px]">
          <div className="space-y-4 p-6 text-sm leading-relaxed text-foreground">
            <p className="whitespace-pre-wrap text-muted-foreground">
              {selectedMail.body || "No content available for this message."}
            </p>
          </div>
        </ScrollArea>
      </CardContent>
      <Separator />
      <CardFooter className="flex flex-wrap gap-2">
        <Button variant="outline">
          <Sparkles className="h-4 w-4" />
          Ask Copilot
        </Button>
        <Button>
          <Reply className="h-4 w-4" />
          Draft reply
        </Button>
      </CardFooter>
    </Card>
  );
};
