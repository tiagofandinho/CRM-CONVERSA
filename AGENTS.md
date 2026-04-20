# AGENTS.md — Conversa CRM

> This file is read automatically by Antigravity and Claude Code at the start of every session.
> It provides the AI with full context about this project so it can work effectively without repeated explanation.

---

## Project Identity

**Product Name:** Conversa CRM
**Repository:** tiagofamaral8-commits/CRM-CONVERSA (GitHub)
**Original name in codebase:** LegalFlow (being rebranded — do not use LegalFlow in new code)
**Type:** Multi-tenant SaaS — Omnichannel CRM + Messaging Platform
**Market:** Brazil (PT-BR, LGPD compliance, BRL currency, WhatsApp-first)
**Status:** UI foundation built (Bolt-generated); real integrations and SaaS infrastructure pending

---

## What This Product Does

Conversa CRM is an integrated omnichannel CRM and communication platform. It unifies:
- **CRM:** Contacts, Companies, Deals/Pipeline (Kanban), Activities, Tasks
- **Omnichannel Inbox:** WhatsApp, Instagram, Facebook Messenger, Email, Google Business Profile, SMS, Web Chat
- **Flow Builder:** Visual no-code bot and automation editor
- **Campaign Attribution:** Meta Ads (fbclid/UTM) linked to contacts and deals
- **Automations:** Event-driven rules (trigger → condition → action)
- **Reports:** Pipeline, agent performance, conversation volume, campaign attribution
- **Multi-tenancy:** Each organization has isolated data (Supabase RLS)
- **White-label:** Custom domain, logo, colors per organization (Phase 2)

The full PRD is in `PRD.md` at the root of this repository.

---

## Tech Stack

### Current (already built — do not replace)
- **Frontend:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS (utility-first; do not add CSS-in-JS)
- **Icons:** Lucide React (do not install other icon libraries)
- **Database:** Supabase (PostgreSQL with Row Level Security)
- **Auth:** Supabase Auth
- **Real-time:** Supabase Realtime

### To Be Added (Phase 1)
- **State management:** Zustand (global UI state) + TanStack Query (server state, caching)
- **Animations:** Framer Motion (all animations; do not use CSS keyframes for complex interactions)
- **Drag & drop:** dnd-kit (Kanban pipeline, sortable lists)
- **Forms:** React Hook Form + Zod (type-safe validation)
- **Date handling:** date-fns
- **Billing:** Stripe (via Supabase Edge Functions)
- **Email sending:** Resend
- **Error tracking:** Sentry
- **Headless components:** Radix UI

### NOT in this project
- Next.js (we use Vite + React Router — do not suggest migrating)
- GraphQL (REST API only)
- Redux (use Zustand)
- Styled Components / Emotion (use Tailwind)
- Axios (use native fetch or TanStack Query)

---

## Project Structure

```
/
├── src/
│   ├── components/          # Shared reusable UI components
│   │   ├── Automations/     # RuleBuilder component
│   │   ├── CRM/             # ContactDrawer, CompanyDrawer, DealDrawer, PipelineBoard, etc.
│   │   └── Inbox/           # CannedResponsePicker, MessageTimeline, ReplyComposer, SLABadge
│   ├── contexts/            # React contexts (AuthContext, NotificationContext)
│   ├── hooks/               # Global custom hooks (useContacts, useDeals, useCustomFields, useCannedResponses, etc.)
│   ├── lib/                 # Utilities (supabase.ts, cn.ts, formatters.ts)
│   ├── pages/               # Route-level page components
│   │   ├── CRM/             # CRM module — index.tsx is the main page
│   │   │   ├── hooks/       # CRM-local hooks (useCRM, useActivities, useWorkflows, etc.)
│   │   │   ├── components/  # CRM-local components (KanbanCard, DealModal, etc.)
│   │   │   └── types.ts     # CRM-specific types (Pipeline, Stage, Deal, Workflow, etc.)
│   │   ├── Inbox/           # Inbox module — InboxPage.tsx + ConversationView.tsx
│   │   │   └── (Inbox.tsx at root re-exports InboxPage for App.tsx routing)
│   │   ├── Reports/         # Reports module — ReportsPage.tsx (active, uses RPCs)
│   │   └── Settings/        # Settings module — SettingsLayout.tsx + sub-pages
│   ├── stores/              # Zustand stores (authStore, inboxStore, uiStore)
│   ├── types/               # Global TypeScript type definitions (deal, contact, company, etc.)
│   ├── App.tsx              # Root component with routing
│   └── main.tsx             # Entry point
├── supabase/                # Database migrations and edge functions
├── PRD.md                   # Full Product Requirements Document
├── SPEC.md                  # Implementation spec (files to create/modify)
├── AGENTS.md                # This file
└── package.json
```

### File placement rules (enforced — do not deviate)
- **Global hooks** (`src/hooks/`) — hooks used by 2+ modules. Use TanStack Query pattern.
- **Module-local hooks** (`src/pages/<Module>/hooks/`) — hooks used only within that module.
- **Global types** (`src/types/`) — types shared across modules.
- **Module-local types** (`src/pages/<Module>/types.ts`) — types used only within that module.
- **Shared components** (`src/components/`) — components used by 2+ pages.
- **Module-local components** (`src/pages/<Module>/components/`) — components used only within that module.
- **Never create** `src/pages/SomePage.tsx` AND `src/pages/SomePage/` — choose one structure per route.

---

## Database Architecture

- **Multi-tenancy:** All tables have an `organization_id` foreign key
- **Row Level Security (RLS):** Enabled on ALL tables — every query is automatically scoped to the authenticated user's organization
- **Key tables:**
  - `organizations` — tenant root
  - `profiles` — users (linked to Supabase auth.users)
  - `contacts` — CRM contacts
  - `companies` — CRM companies
  - `deals` — sales pipeline opportunities
  - `channels` — connected communication channels (WhatsApp, Instagram, etc.)
  - `conversations` — conversation threads
  - `messages` — individual messages within conversations
  - `automations` — automation rules
  - `flows` — Flow Builder definitions
  - `audit_logs` — immutable audit trail

**Critical rule:** Never write a database query without the organization_id filter. RLS handles this automatically, but always be explicit in Edge Functions and backend code.

---

## ⚡ Core Architecture Principle: Thin Client, Fat Server

**This is the most important architectural rule in this project. It must be applied to every single feature.**

### What it means

| Layer | Responsibility |
|---|---|
| **Frontend (React)** | Render UI. Display data. Handle user interactions. Show loading/error states. UX-only validation (instant feedback). Optimistic updates for perceived speed. Nothing else. |
| **Server (Supabase Edge Functions + DB)** | All business logic. All validation. All security enforcement. All third-party API calls. All data transformation. All authorization checks. |

### The rule in practice

**Frontend MAY:**
- Render components and manage UI state (Zustand)
- Show validation errors to the user (React Hook Form + Zod) — but only for UX; never trust it for security
- Make API calls to Supabase (read/write data through RLS-protected tables)
- Show optimistic updates while waiting for server confirmation
- Handle routing, animations, and layout

**Frontend MUST NEVER:**
- Contain business logic (pricing calculations, SLA logic, attribution logic, routing rules)
- Call third-party APIs directly (WhatsApp API, Meta Ads API, Instagram API, Stripe API, Resend) — these always go through Edge Functions
- Trust its own validation for security — always re-validate on the server
- Store sensitive data (API keys, tokens, secrets) — even in memory beyond what's needed to display it
- Calculate permissions or roles — ask the server; never derive from frontend state
- Process webhooks — webhooks always hit Edge Functions, never the frontend

### Where business logic lives

```
supabase/functions/           ← ALL third-party integrations, business logic, webhooks
  ├── whatsapp-webhook/       ← Receives WhatsApp messages, validates, stores
  ├── instagram-webhook/      ← Receives Instagram messages
  ├── send-message/           ← Routes outbound messages to correct channel API
  ├── stripe-webhook/         ← Handles subscription events
  ├── meta-ads-sync/          ← Fetches campaign attribution from Meta Ads API
  ├── automation-engine/      ← Executes automation rules
  ├── flow-runner/            ← Executes Flow Builder bot flows
  └── create-organization/    ← Onboarding logic (create org, seed default data)

supabase/migrations/          ← Database schema, RLS policies, triggers
  └── (all authorization rules live here as RLS policies — never in frontend)
```

### Concrete examples

❌ **Wrong — business logic in frontend:**
```typescript
// React component — NEVER do this
const handleSendMessage = async (text: string) => {
  const response = await fetch('https://graph.facebook.com/messages', {
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` },
    body: JSON.stringify({ message: text })
  })
}
```

✅ **Correct — frontend calls Edge Function, server does the work:**
```typescript
// React component — correct
const handleSendMessage = async (text: string) => {
  const { error } = await supabase.functions.invoke('send-message', {
    body: { conversationId, text, channel: 'whatsapp' }
  })
  // Edge Function handles: auth check, rate limit, WhatsApp API call, message storage, audit log
}
```

❌ **Wrong — permission check in frontend:**
```typescript
// React component — NEVER do this
if (user.role === 'admin') { showDeleteButton() }
```

✅ **Correct — RLS on Supabase enforces it; frontend just renders what it receives:**
```typescript
// The delete button is shown only if the query returns the record
// If RLS denies access, the record won't be returned — no need to check role in frontend
const { data } = await supabase.from('contacts').delete().eq('id', contactId)
```

---

## Coding Standards

### TypeScript
- Strict mode enabled (`strict: true` in tsconfig)
- All components must be typed — no `any` types
- Use `interface` for object shapes, `type` for unions and aliases
- Export types from `src/types/` directory

### React
- Functional components only — no class components
- Custom hooks for all data fetching logic (e.g., `useContacts`, `useConversations`)
- Use TanStack Query for all async data (once installed); do not use useState for server data
- Use Zustand for global UI state (modal open/close, active conversation, sidebar state)

### File Naming
- Components: `PascalCase.tsx` (e.g., `ContactDrawer.tsx`)
- Hooks: `camelCase.ts` with `use` prefix (e.g., `useContacts.ts`)
- Utilities: `camelCase.ts` (e.g., `formatDate.ts`)
- Types: `camelCase.ts` (e.g., `contact.ts`)
- Pages: `PascalCase.tsx` in `src/pages/` directory

### Styling (Tailwind)
- Use Tailwind utility classes only — no custom CSS unless absolutely necessary
- Use `cn()` utility (clsx + tailwind-merge) for conditional class names
- Color tokens from `tailwind.config.js` — do not use hardcoded hex values in className
- Responsive: mobile-first (`md:`, `lg:` breakpoints)

### Supabase
- All Supabase calls go through `src/lib/supabase.ts`
- Use `supabase.from('table').select()` pattern — never raw SQL in frontend
- Edge Functions for: webhook handling, Stripe webhooks, third-party API calls (Meta Ads, WhatsApp)
- Never expose service role key in frontend code

### Animations (Framer Motion)
- Use `transform` and `opacity` only — never animate `width`, `height`, `top`, `left`
- Always implement `prefers-reduced-motion` support
- Drawer/modal: spring `{ stiffness: 300, damping: 30 }`
- Drag: spring `{ stiffness: 400, damping: 28 }`
- List items: `{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }`

### Error Handling
- All async operations must have try/catch
- User-facing errors must show a toast notification (not console.error only)
- Log errors to Sentry in production

---

## Critical Rules — Never Violate

1. **THIN CLIENT, FAT SERVER** — business logic, third-party API calls, and security checks always live in Supabase Edge Functions or database RLS. Never in React components or hooks.
2. **Never use `LegalFlow` in new code** — the product is being rebranded to Conversa CRM
3. **Never query the database without organization_id scope** — multi-tenancy isolation is critical
4. **Never call third-party APIs from the frontend** — WhatsApp, Instagram, Meta Ads, Stripe, Resend always go through Edge Functions
5. **Never store API keys or secrets in frontend code** — use Supabase Edge Functions secrets
6. **Never commit `.env` files** — `.env` is in `.gitignore`
7. **Never disable Row Level Security on any Supabase table**
8. **Never trust frontend validation for security** — always re-validate on the server (Edge Function or DB constraint)
9. **Never use inline styles** — use Tailwind classes
10. **Always handle loading and error states** — no component should render without loading/error UI
11. **Always write an audit log entry for destructive or sensitive actions** — via `audit_logs` table in Edge Functions

---

## Current State & What Needs to Be Built

### ✅ Already Exists (UI only — no real integrations)
- Dashboard with KPIs
- Inbox UI
- Contacts/CRM module
- Flow Builder UI
- Automation rules UI
- Reports UI
- Team management UI
- API & Webhooks UI
- White-label settings UI
- AI Assistant UI

### ❌ Not Built Yet (Priority order)
1. WhatsApp Business API real integration (webhook + send messages)
2. Instagram Graph API real integration
3. Google Business Profile Messaging real integration
4. Stripe billing integration (subscription plans)
5. Multi-tenancy onboarding flow (create organization on sign-up)
6. Real Supabase RLS policies for all tables
7. Zustand + TanStack Query setup
8. Framer Motion + dnd-kit installation and integration
9. Meta Ads attribution (fbclid/UTM capture + Ads Insights API)
10. Real-time notifications (Supabase Realtime subscriptions in UI)

---

## Environment Variables

```env
VITE_SUPABASE_URL=           # Supabase project URL
VITE_SUPABASE_ANON_KEY=      # Supabase anon/public key
# The following are set in Supabase Edge Functions secrets (never in frontend):
# SUPABASE_SERVICE_ROLE_KEY
# STRIPE_SECRET_KEY
# STRIPE_WEBHOOK_SECRET
# META_APP_SECRET
# WHATSAPP_API_TOKEN
# RESEND_API_KEY
```

---

## Useful Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run Supabase locally
npx supabase start

# Deploy Edge Function
npx supabase functions deploy <function-name>

# Run database migration
npx supabase db push
```

---

## Reference Documents

- `PRD.md` — Full product requirements, features, MoSCoW, roadmap
- `SPEC.md` — Implementation spec (what to build, in what order, which files)
- `CHANGELOG.md` — History of changes

---

*Last updated: April 2026 | Conversa CRM v1.0*
