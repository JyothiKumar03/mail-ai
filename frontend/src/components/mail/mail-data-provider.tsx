"use client";

import type { ReactNode } from "react";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import { useMails } from "@/hooks/use-mails";
import type { MailItem } from "@/lib/mail";

type MailDataContextValue = {
  mails: MailItem[];
  isLoading: boolean;
  error: string | null;
  selectedMail: MailItem | null;
  selectedId: string | null;
  setSelectedId: (id: string) => void;
  refetch: () => void;
};

const MailDataContext = createContext<MailDataContextValue | undefined>(
  undefined
);

type MailDataProviderProps = {
  children: ReactNode;
  emailAddress?: string;
  mailAccountId?: string;
  limit?: number;
  initialSelectedId?: string;
};

export const MailDataProvider = ({
  children,
  emailAddress,
  mailAccountId,
  limit,
  initialSelectedId
}: MailDataProviderProps) => {
  const { data, isLoading, error, refetch } = useMails({
    emailAddress,
    mailAccountId,
    limit
  });
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId ?? null
  );

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedId(initialSelectedId);
    }
  }, [initialSelectedId]);

  useEffect(() => {
    if (data.length === 0) return;
    const hasMatch = selectedId
      ? data.some((mail) => mail.id === selectedId)
      : false;
    if (!selectedId || !hasMatch) {
      setSelectedId(data[0].id);
    }
  }, [data, selectedId]);

  const selectedMail = useMemo(
    () => data.find((mail) => mail.id === selectedId) ?? null,
    [data, selectedId]
  );

  const value = useMemo(
    () => ({
      mails: data,
      isLoading,
      error,
      selectedMail,
      selectedId,
      setSelectedId,
      refetch
    }),
    [data, error, isLoading, refetch, selectedId, selectedMail]
  );

  return (
    <MailDataContext.Provider value={value}>
      {children}
    </MailDataContext.Provider>
  );
};

export const useMailData = () => {
  const context = useContext(MailDataContext);
  if (!context) {
    throw new Error("useMailData must be used within MailDataProvider");
  }
  return context;
};
