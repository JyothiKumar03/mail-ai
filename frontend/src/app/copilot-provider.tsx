"use client";

import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { CopilotKit } from "@copilotkit/react-core";

type CopilotProviderProps = {
  children: ReactNode;
};

type CopilotRuntimeStatus = {
  enabled: boolean;
  ready: boolean;
};

const CopilotRuntimeContext = createContext<CopilotRuntimeStatus>({
  enabled: false,
  ready: false
});

export const useCopilotRuntimeStatus = () =>
  useContext(CopilotRuntimeContext);

export function CopilotProvider({ children }: CopilotProviderProps) {
  const enableCopilot = process.env.NEXT_PUBLIC_ENABLE_COPILOTKIT === "true";
  const runtimeUrl = process.env.NEXT_PUBLIC_COPILOT_RUNTIME_URL;
  const agent = process.env.NEXT_PUBLIC_COPILOT_AGENT;
  const enableAgentLock =
    process.env.NEXT_PUBLIC_COPILOT_AGENT_LOCK === "true";
  const publicApiKey = process.env.NEXT_PUBLIC_COPILOT_PUBLIC_API_KEY;

  const enabled = enableCopilot && Boolean(runtimeUrl);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!enabled || !runtimeUrl) {
      setReady(false);
      return;
    }

    let ignore = false;
    const controller = new AbortController();

    const checkRuntime = async () => {
      try {
        const response = await fetch(`${runtimeUrl}/info`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
          signal: controller.signal
        });

        if (!ignore) {
          setReady(response.ok);
        }
      } catch {
        if (!ignore) {
          setReady(false);
        }
      }
    };

    checkRuntime();

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [enabled, runtimeUrl]);

  const status = useMemo(
    () => ({
      enabled,
      ready
    }),
    [enabled, ready]
  );

  if (!enabled || !ready || !runtimeUrl) {
    return (
      <CopilotRuntimeContext.Provider value={status}>
        {children}
      </CopilotRuntimeContext.Provider>
    );
  }

  return (
    <CopilotRuntimeContext.Provider value={status}>
      <CopilotKit
        runtimeUrl={runtimeUrl}
        agent={enableAgentLock ? agent : undefined}
        publicApiKey={publicApiKey || undefined}
        showDevConsole={false}
      >
        {children}
      </CopilotKit>
    </CopilotRuntimeContext.Provider>
  );
}
