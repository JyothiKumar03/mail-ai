"use client";

import { useCallback, useEffect, useState } from "react";

import type { MailApiItem, MailItem } from "@/lib/mail";
import { normalizeMailItem } from "@/lib/mail";

type UseMailsOptions = {
  emailAddress?: string;
  mailAccountId?: string;
  limit?: number;
};

type UseMailsState = {
  data: MailItem[];
  isLoading: boolean;
  error: string | null;
};

const buildMailsUrl = ({
  emailAddress,
  mailAccountId,
  limit
}: UseMailsOptions) => {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
    "http://localhost:8000";
  const params = new URLSearchParams();

  if (emailAddress) {
    params.set("email_address", emailAddress);
  }

  if (mailAccountId) {
    params.set("mail_account_id", mailAccountId);
  }

  params.set("limit", String(limit ?? 25));

  return `${baseUrl}/api/v1/mail/gmail/mails?${params.toString()}`;
};

export const useMails = (options: UseMailsOptions) => {
  const [state, setState] = useState<UseMailsState>({
    data: [],
    isLoading: false,
    error: null
  });

  const fetchMails = useCallback(
    async (signal?: AbortSignal) => {
      if (!options.emailAddress && !options.mailAccountId) {
        setState((prev) => ({
          ...prev,
          data: [],
          isLoading: false,
          error: null
        }));
        return;
      }

      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const response = await fetch(buildMailsUrl(options), {
          signal,
          headers: { "Content-Type": "application/json" }
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch mails (${response.status})`);
        }

        const payload: { data?: MailApiItem[] } = await response.json();
        const items = (payload.data ?? []).map(normalizeMailItem);

        setState({
          data: items,
          isLoading: false,
          error: null
        });
      } catch (error) {
        if ((error as Error).name === "AbortError") {
          return;
        }

        setState({
          data: [],
          isLoading: false,
          error: (error as Error).message
        });
      }
    },
    [options.emailAddress, options.mailAccountId, options.limit]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchMails(controller.signal);
    return () => controller.abort();
  }, [fetchMails]);

  return {
    ...state,
    refetch: () => fetchMails()
  };
};
