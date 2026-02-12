"use client";

import { RefreshCcw, Mailbox } from "lucide-react";

import { useMailData } from "@/components/mail/mail-data-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type MailToolbarProps = {
  emailValue: string;
  onEmailChange: (value: string) => void;
  onApply: () => void;
};

export const MailToolbar = ({
  emailValue,
  onEmailChange,
  onApply
}: MailToolbarProps) => {
  const { mails, isLoading, error, refetch } = useMailData();

  return (
    <section className="rounded-3xl border border-border/80 bg-white/90 p-6 shadow-[0_18px_50px_rgba(244,114,182,0.08)] backdrop-blur">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pink-100 text-pink-600">
            <Mailbox className="h-6 w-6" />
          </div>
          <div>
            <p className="font-display text-2xl font-semibold text-foreground">
              Inbox
            </p>
            <p className="text-sm text-muted-foreground">
              Latest mail for your connected account.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{mails.length} mails</Badge>
          {isLoading ? <Badge variant="subtle">Syncing</Badge> : null}
        </div>
      </div>

      <form
        className="mt-5 flex flex-col gap-3 md:flex-row md:items-center"
        onSubmit={(event) => {
          event.preventDefault();
          onApply();
        }}
      >
        <div className="flex-1">
          <Input
            value={emailValue}
            onChange={(event) => onEmailChange(event.target.value)}
            placeholder="mailbox email address"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Load mailbox</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => refetch()}
          >
            <RefreshCcw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </form>

      {error ? (
        <p className="mt-3 text-sm text-destructive">{error}</p>
      ) : null}
    </section>
  );
};
