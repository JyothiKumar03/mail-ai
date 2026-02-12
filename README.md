# Mail AI

## Current Decision (UI First, No Breakage)
CopilotKit is **disabled by default** in the frontend so the UI loads without any backend/runtime errors.  
When you're ready, you can enable CopilotKit by flipping one env flag.

### Frontend (Next.js)
`frontend/.env`
```
NEXT_PUBLIC_ENABLE_COPILOTKIT=false
NEXT_PUBLIC_COPILOT_RUNTIME_URL=http://localhost:8000/copilotkit
NEXT_PUBLIC_COPILOT_AGENT=mail-ai
NEXT_PUBLIC_COPILOT_AGENT_LOCK=false
```

To enable CopilotKit:
1. Set `NEXT_PUBLIC_ENABLE_COPILOTKIT=true`
2. Restart the frontend dev server.

Agent lock:
- Keep `NEXT_PUBLIC_COPILOT_AGENT_LOCK=false` unless your runtime actually registers that agent.

### Backend (Express)
The API exposes a CopilotKit runtime at:
```
POST /copilotkit
POST /copilotkit/info
```

It currently registers a **placeholder agent** named `mail-ai` to satisfy agent sync
until the real LLM/agent is wired.

Start backend:
```
cd api
npm run dev
```

Sanity check:
```
curl -X POST -d '{}' http://localhost:8000/copilotkit/info
```

### Why this setup?
CopilotKit UI **requires** a Copilot Runtime endpoint + agent registry.  
Until the real runtime is ready, keeping the UI stable is the priority.
