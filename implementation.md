Below is a **clean, step-by-step “operating manual”** for shipping this task with **CopilotKit on FE + an Express Copilot Runtime on BE**, while keeping your system **HTTP-only from your point of view** (you mount one endpoint; CopilotKit handles the protocol + streaming).

---

## The mental model (3 layers of context)

### Layer A — UI context (frontend, live)

**Source of truth:** your React state/store (Zustand/Redux).
**Goal:** Let the assistant *see* what the user is seeing, and *change* it only via tools.

* View: inbox/sent/detail/compose
* Filters: from, q, unreadOnly, date range
* Selected email: id + minimal header info (and body only when needed)
* Draft: to, subject, body, mode (new/reply), replyToId

This is what you expose via `useCopilotReadable`. ([CopilotKit][1])

### Layer B — Mail/data context (backend, canonical)

**Source of truth:** your mail integration service (Gmail/Graph + DB/cache).
**Goal:** The assistant never “guesses” emails. It asks the backend tools to search/open/send.

Backend tools you register in Copilot Runtime:

* `mail_search(filters)`
* `mail_get(id)`
* `mail_send({to, subject, body})` (gated by confirmation)

CopilotKit explicitly supports backend actions in the runtime. ([CopilotKit][2])

### Layer C — Chat context (conversation memory)

**Source of truth:** either localStorage (fast) or DB (better).
**Goal:** “old chat context and all” survives reload, and the agent stays consistent.

CopilotKit has a guide for saving/restoring messages via localStorage. ([CopilotKit][3])

---

## Architecture (what talks to what)

### Frontend (Next.js)

* Mail UI (your existing)
* Copilot panel (CopilotSidebar/Popup)
* **Readables** (expose UI state) + **Frontend tools** (update UI state) ([CopilotKit][4])
* (Optional) HITL confirmation tool for “Send” ([CopilotKit][5])

### Backend (Express)

* `/copilotkit` → **Copilot Runtime endpoint** (single HTTP mount; streaming)
* Your mail routes/services (already built)
* (Optional) chat persistence endpoints

Copilot Runtime is the backend component handling LLM comms + message history + state. ([CopilotKit][6])

---

# Step-by-step implementation (do this in order)

## Step 1 — Make UI state a single source of truth

Pick Zustand (recommended) or Redux. The store should cover **everything the assistant can “paint”**.

**Store shape (minimum):**

* `view`
* `folder`
* `filters`
* `selectedEmailId`
* `selectedEmailSummary` (id/from/subject/date/snippet/unread)
* `draft` (to/subject/body/mode/replyToId)
* `list` (email summaries currently shown)

**Rule:** Only store **summaries** in list view. Fetch full body only in detail view.

Why: keeps LLM context small and prevents “dumping inbox into prompt”.

---

## Step 2 — Expose “clean context” with `useCopilotReadable`

Create one component that mounts globally (layout) and registers your readables.

What to expose:

* `currentView`, `folder`
* `activeFilters`
* `openEmail` (id/from/subject/date/snippet + maybe body if opened)
* `composeDraft`
* `lastUserIntent` (optional: “user is trying to search”)

`useCopilotReadable` is meant exactly for sharing live app state/context. ([CopilotKit][1])

**Important hygiene**

* Don’t expose raw OAuth tokens, headers, internal IDs.
* Don’t expose full inbox bodies by default (only when user opened that mail).

---

## Step 3 — Implement frontend tools (the “AI controls UI” part)

Use `useFrontendTool` to define tools the AI can call to mutate UI state. ([CopilotKit][4])

### Your core UI tool set (keep it small but powerful)

**Navigation**

1. `ui_navigate({view, folder?})`

**Filtering + list refresh**
2) `ui_set_filters({from?, q?, after?, before?, unread?})`

**Open mail**
3) `ui_open_email({id})`

**Compose**
4) `ui_start_compose({to?, subject?, body?, mode?, replyToId?})`
5) `ui_update_draft({to?, subject?, body?})`

**(Bonus + safety) Send confirmation**
6) `ui_confirm_send({draft}) -> boolean` using HITL ([CopilotKit][5])

### Key rule (this makes it “paint UI”)

Your tools should **visibly update**:

* When the agent “fills To/Subject/Body”, that must literally update the form inputs (bind inputs to store).
* When it filters, the main inbox list must update (store list updates).

---

## Step 4 — Backend: mount Copilot Runtime at `/copilotkit`

You don’t “write GraphQL”. You just mount the runtime HTTP endpoint in Express. Runtime endpoint setup is documented, and the self-hosting guide describes the runtime’s responsibilities. ([DeepWiki][7])

### Runtime config

* Add an LLM adapter (e.g., OpenAIAdapter).
* Register backend actions: `mail_search`, `mail_get`, `mail_send`. ([CopilotKit][2])

### CORS

Allow your Next.js origin and credentials if needed.

### “Agent not found” permanent fix

Do **not** pass `agent` in `<CopilotKit />` unless you’re doing a multi-agent/coagents setup. (Your earlier error was from trying to select an agent name that doesn’t exist.)

---

## Step 5 — Make the assistant reliable: one “policy prompt” + tool-first behavior

In your Copilot UI component (sidebar/popup), set `instructions` with rules:

**Must-haves in instructions**

* “You must control the UI via tools, not just reply in text.”
* “Never invent emails—use `mail_search` / `mail_get`.”
* “Before sending email: fill compose UI, then ask for confirmation (HITL).”
* “If user says ‘Reply to this’, use openEmail context.”

This is the biggest difference between a “chatbot” and a “UI-driving copilot”.

---

## Step 6 — Context persistence (“old chat context and all”)

### Option A (fastest, good enough for task): localStorage

Implement save/restore using CopilotKit’s pattern. ([CopilotKit][3])
Store:

* chat messages
* last known `conversationId`
* (optional) last filters/view so reload looks consistent

### Option B (better): DB persistence

* FE generates `conversationId` once (localStorage).
* Each message send includes `conversationId` (header or body).
* BE stores messages keyed by `conversationId`.
* On load, FE calls `/conversations/:id` and rehydrates chat + optionally UI state.

**Clean context trick:** store a rolling “summary” field too:

* `conversation_summary` updated every N turns
* Feed summary + last ~10 turns to the model (keeps tokens stable)

---

## Step 7 — “Search & Display” and “Navigate & Open” flows (exact runtime behavior)

### Flow: “Show emails from last 10 days”

1. User says it
2. Assistant calls backend tool: `mail_search({folder:"inbox", after: <date-10d>})`
3. Assistant calls frontend tool: `ui_set_filters({after:..., before:...})`
4. Frontend refreshes list view using returned results OR triggers your existing list fetch
5. Assistant replies with a short confirmation + optionally renders previews

### Flow: “Open the latest email from David”

1. `mail_search({from:"david", limit: 5, folder:"inbox"})`
2. pick newest
3. `ui_open_email({id})`
4. UI navigates to detail view, loads body via `mail_get(id)` (either agent calls backend tool OR UI does it)

### Flow: “Send an email to X…”

1. Assistant calls `ui_start_compose({to, subject, body})` (visible fill)
2. Assistant calls `ui_confirm_send({draft})` (HITL)
3. If approved → assistant calls `mail_send({to, subject, body})`
4. UI navigates to Sent + shows toast

HITL is designed specifically to pause and wait for user approval. ([CopilotKit][5])

---

## Step 8 — Real-time mail sync integration (keep context consistent)

You already have sync; wire it into the store:

* If view=Inbox and filters match → insert/update list items
* If selectedEmailId matches a changed thread → refresh detail
* Expose `lastSyncAt` and `unreadCount` as readables (helps assistant answer “any new mail?”)

---

# Implementation checklist (for you + your “AI agents”)

### FE checklist

* [ ] One store controlling view, filters, list, detail, draft
* [ ] `useCopilotReadable` publishes minimal, structured state ([CopilotKit][1])
* [ ] `useFrontendTool` defines UI-driving tools (navigate, filters, open, compose, updateDraft) ([CopilotKit][4])
* [ ] Inputs are controlled by store (so fills are visible)
* [ ] HITL confirm tool before send ([CopilotKit][5])
* [ ] Chat history persisted (localStorage first) ([CopilotKit][3])

### BE checklist

* [ ] Express mounts `/copilotkit` runtime endpoint ([DeepWiki][7])
* [ ] Backend actions: mail_search, mail_get, mail_send ([CopilotKit][2])
* [ ] CORS correct
* [ ] Mail service tokens remain server-side
* [ ] Optional: chat DB persistence keyed by conversationId

---

## If you want “super clean context”, do this one extra thing

Create a **single “copilot_context” object** from your store and expose *only that* via `useCopilotReadable`:

```json
{
  "view": "detail",
  "folder": "inbox",
  "filters": { "from": "sarah", "after": "2026-02-01", "unread": true },
  "openEmail": { "id": "...", "from": "...", "subject": "...", "date": "...", "snippet": "..." },
  "draft": { "to": "", "subject": "Re: ...", "body": "...", "mode": "reply" }
}
```

This makes the model’s mental state stable and prevents “context spaghetti”.

---

If you paste your **current store shape** (or the key React state you have) + your **mail endpoints** (search/get/send), I’ll map it into:

* the exact `useCopilotReadable` payload,
* the exact `useFrontendTool` tool schemas,
* and the backend action wrappers you should register in the runtime—so your assistant starts behaving like a UI driver immediately.

[1]: https://docs.copilotkit.ai/reference/hooks/useCopilotReadable?ref=github_readme&utm_source=chatgpt.com "useCopilotReadable - docs.copilotkit.ai"
[2]: https://docs.copilotkit.ai/direct-to-llm/guides/backend-actions?utm_source=chatgpt.com "Backend Actions & Agents - docs.copilotkit.ai"
[3]: https://docs.copilotkit.ai/direct-to-llm/guides/messages-localstorage?utm_source=chatgpt.com "Saving and restoring messages - docs.copilotkit.ai"
[4]: https://docs.copilotkit.ai/reference/hooks/useFrontendTool?utm_source=chatgpt.com "useFrontendTool - docs.copilotkit.ai"
[5]: https://docs.copilotkit.ai/reference/hooks/useHumanInTheLoop?utm_source=chatgpt.com "useHumanInTheLoop - docs.copilotkit.ai"
[6]: https://docs.copilotkit.ai/direct-to-llm/guides/self-hosting?utm_source=chatgpt.com "Self Hosting (Copilot Runtime) - docs.copilotkit.ai"
[7]: https://deepwiki.com/CopilotKit/CopilotKit/4.2-runtime-endpoint-setup?utm_source=chatgpt.com "Runtime Endpoint Setup | CopilotKit/CopilotKit | DeepWiki"
