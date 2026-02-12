import { randomUUID } from "crypto";
import { Observable } from "rxjs";
import { AbstractAgent } from "@ag-ui/client";
import type { BaseEvent, RunAgentInput } from "@ag-ui/core";
import { EventType } from "@ag-ui/core";
import {
  CopilotRuntime,
  EmptyAdapter,
  copilotRuntimeNodeExpressEndpoint
} from "@copilotkit/runtime";

import { env } from "./constants/env";

class PlaceholderAgent extends AbstractAgent {
  run(_input: RunAgentInput): Observable<BaseEvent> {
    const messageId = randomUUID();
    const content =
      "Copilot runtime is wired. Connect the real agent backend to enable responses.";

    return new Observable<BaseEvent>((subscriber) => {
      subscriber.next({
        type: EventType.TEXT_MESSAGE_START,
        messageId,
        role: "assistant"
      });
      subscriber.next({
        type: EventType.TEXT_MESSAGE_CONTENT,
        messageId,
        delta: content
      });
      subscriber.next({
        type: EventType.TEXT_MESSAGE_END,
        messageId
      });
      subscriber.complete();
    });
  }
}

const agentName = env.COPILOT_AGENT_NAME || "mail-ai";

const runtime = new CopilotRuntime({
  agents: {
    [agentName]: new PlaceholderAgent({
      agentId: agentName,
      description: "Mail AI placeholder agent"
    })
  }
});

const corsOrigin =
  env.CORS_ORIGIN === "*"
    ? "*"
    : env.CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean);

export const copilotkitHandler = copilotRuntimeNodeExpressEndpoint({
  runtime,
  serviceAdapter: new EmptyAdapter(),
  endpoint: "/copilotkit",
  cors: { origin: corsOrigin }
});
