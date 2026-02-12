"use client";

import Link from "next/link";
import { Mail } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { MailItem } from "@/lib/mail";
import { formatMailTime, getSenderName } from "@/lib/mail";
import { cn } from "@/lib/utils";

type MailListItemProps = {
  mail: MailItem;
  isActive: boolean;
  onSelect: () => void;
};

export const MailListItem = ({ mail, isActive, onSelect }: MailListItemProps) => {
  const sender = getSenderName(mail.from);

  return (
    <Link
      href={`/mail/${mail.id}`}
      onClick={onSelect}
      className={cn(
        "group flex w-full flex-col gap-3 rounded-2xl border border-border/80 bg-white/80 p-4 text-left transition hover:shadow-sm",
        isActive ? "border-pink-200 bg-pink-50/80" : "hover:border-pink-100 hover:bg-white"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-100 text-pink-600">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{sender}</p>
            <p className="text-xs text-muted-foreground">
              {formatMailTime(mail.time)}
            </p>
          </div>
        </div>
        <Badge variant="subtle">New</Badge>
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">
          {mail.subject || "Untitled message"}
        </p>
        <p className="text-xs text-muted-foreground">
          {mail.body ? mail.body.slice(0, 120) : "No preview available."}
        </p>
      </div>
    </Link>
  );
};
