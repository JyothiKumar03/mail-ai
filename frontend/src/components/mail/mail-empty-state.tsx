"use client";

import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

type MailEmptyStateProps = {
  title: string;
  description: string;
  icon: ReactNode;
};

export const MailEmptyState = ({
  title,
  description,
  icon
}: MailEmptyStateProps) => {
  return (
    <Card className="flex h-full flex-col items-center justify-center gap-4 border-dashed bg-white/80 p-8 text-center shadow-none">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-50 text-pink-500">
        {icon}
      </div>
      <div className="space-y-2">
        <p className="text-lg font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </Card>
  );
};
