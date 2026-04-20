# SPEC.md — Conversa CRM Implementation Plan

> **Phase 1 MVP** implementation specification.
> Every section references files to create or modify, in priority order.
> All business logic lives in Supabase Edge Functions or DB (Thin Client, Fat Server).
> Never write business logic, third-party API calls, or security checks in React.

---

## How to Read This Document

- **[CREATE]** — new file that does not exist yet
- **[MODIFY]** — existing file that needs changes
- Each section lists files in execution order within its priority tier
- Priority 1 = must be done first (everything else depends on it)

---

## Priority 1 — Foundation (Infrastructure & Multi-tenancy)

These must exist before any feature can work correctly. Do not skip or defer.

---

### 1.1 Install Phase 1 Dependencies

**File:** `package.json` **[MODIFY]**

Add the following dependencies:

```bash
npm install zustand @tanstack/react-query framer-motion @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities react-hook-form zod @hookform/resolvers date-fns @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-tooltip @radix-ui/react-select @radix-ui/react-popover @radix-ui/react-separator @radix-ui/react-avatar @radix-ui/react-checkbox @radix-ui/react-switch @radix-ui/react-tabs @radix-ui/react-toast clsx tailwind-merge @sentry/react
```

---

### 1.2 TypeScript Type Definitions

**File:** `src/types/index.ts` **[CREATE]**

Export all shared types from one entry point.

**File:** `src/types/organization.ts` **[CREATE]**

```typescript
export interface Organization {
  id: string
  name: string
  slug: string
  plan: 'starter' | 'growth' | 'business'
  plan_status: 'active' | 'trialing' | 'past_due' | 'canceled'
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  logo_url: string | null
  primary_color: string | null
  custom_domain: string | null
  timezone: string           // default: 'America/Sao_Paulo'
  locale: string             // default: 'pt-BR'
  created_at: string
  updated_at: string
}
```

**File:** `src/types/profile.ts` **[CREATE]**

```typescript
export type UserRole = 'admin' | 'manager' | 'agent' | 'viewer'

export interface Profile {
  id: string
  organization_id: string
  user_id: string            // references auth.users
  full_name: string
  email: string
  avatar_url: string | null
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string
}
```

**File:** `src/types/contact.ts` **[CREATE]**

```typescript
export interface Contact {
  id: string
  organization_id: string
  full_name: string
  email: string | null
  phone: string | null
  company_id: string | null
  tags: string[]
  custom_fields: Record<string, unknown>
  attribution: Attribution | null
  is_deleted: boolean
  created_at: string
  updated_at: string
}

export interface Attribution {
  fbclid: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  utm_term: string | null
  meta_campaign_name: string | null
  meta_adset_name: string | null
  meta_ad_name: string | null
  captured_at: string
}
```

**File:** `src/types/company.ts` **[CREATE]**

```typescript
export interface Company {
  id: string
  organization_id: string
  name: string
  domain: string | null
  industry: string | null
  size: string | null
  tags: string[]
  custom_fields: Record<string, unknown>
  is_deleted: boolean
  created_at: string
  updated_at: string
}
```

**File:** `src/types/deal.ts` **[CREATE]**

```typescript
export interface Deal {
  id: string
  organization_id: string
  title: string
  value: number | null
  currency: string           // default: 'BRL'
  pipeline_id: string
  stage_id: string
  stage_order: number
  contact_id: string | null
  company_id: string | null
  assigned_to: string | null // profile id
  expected_close_date: string | null
  outcome: 'won' | 'lost' | null
  outcome_reason: string | null
  tags: string[]
  custom_fields: Record<string, unknown>
  is_deleted: boolean
  created_at: string
  updated_at: string
}

export interface Pipeline {
  id: string
  organization_id: string
  name: string
  is_default: boolean
  created_at: string
}

export interface PipelineStage {
  id: string
  pipeline_id: string
  name: string
  type: 'active' | 'won' | 'lost'
  color: string
  order: number
}
```

**File:** `src/types/channel.ts` **[CREATE]**

```typescript
export type ChannelType =
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'google_business'
  | 'email'
  | 'sms'
  | 'webchat'

export interface Channel {
  id: string
  organization_id: string
  name: string
  type: ChannelType
  is_active: boolean
  credentials_ref: string    // key name in Edge Function secrets — never raw credential
  sla_first_response_minutes: number
  sla_resolution_minutes: number
  routing_strategy: 'round_robin' | 'least_busy' | 'manual'
  config: Record<string, unknown>  // channel-specific non-secret config
  created_at: string
  updated_at: string
}
```

**File:** `src/types/conversation.ts` **[CREATE]**

```typescript
export type ConversationStatus = 'open' | 'pending' | 'closed'

export interface Conversation {
  id: string
  organization_id: string
  channel_id: string
  channel_type: ChannelType
  contact_id: string | null
  assigned_to: string | null   // profile id
  team_id: string | null
  status: ConversationStatus
  deal_id: string | null
  tags: string[]
  sla_first_response_due: string | null
  sla_resolution_due: string | null
  sla_first_response_met: boolean | null
  sla_resolution_met: boolean | null
  last_message_at: string | null
  last_message_preview: string | null
  is_read: boolean
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  conversation_id: string
  organization_id: string
  sender_type: 'contact' | 'agent' | 'bot' | 'system'
  sender_id: string | null
  content: string
  content_type: 'text' | 'image' | 'audio' | 'video' | 'document' | 'template'
  attachments: Attachment[]
  is_internal_note: boolean
  channel_message_id: string | null   // external ID from WhatsApp/Instagram/etc.
  delivered_at: string | null
  read_at: string | null
  created_at: string
}

export interface Attachment {
  id: string
  url: string
  filename: string
  mime_type: string
  size_bytes: number
}
```

**File:** `src/types/automation.ts` **[CREATE]**

```typescript
export interface Automation {
  id: string
  organization_id: string
  name: string
  is_active: boolean
  trigger_event: string
  conditions: AutomationCondition[]
  actions: AutomationAction[]
  execution_order: number
  created_at: string
  updated_at: string
}

export interface AutomationCondition {
  field: string
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'gt' | 'lt'
  value: string | number | boolean
  logic: 'AND' | 'OR'
}

export interface AutomationAction {
  type: 'assign_agent' | 'assign_team' | 'add_tag' | 'remove_tag' | 'change_status' | 'send_canned_response' | 'create_deal' | 'fire_webhook'
  params: Record<string, unknown>
}
```

**File:** `src/types/audit.ts` **[CREATE]**

```typescript
export interface AuditLog {
  id: string
  organization_id: string
  user_id: string
  action: string
  entity_type: string
  entity_id: string
  metadata: Record<string, unknown>
  ip_address: string | null
  created_at: string
}
```

---

### 1.3 Supabase Client

**File:** `src/lib/supabase.ts` **[MODIFY]**

Ensure the client is typed with the full Database type generated from Supabase schema. All calls must go through this singleton.

```typescript
import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/supabase-generated'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)
```

**File:** `src/types/supabase-generated.ts` **[CREATE]**

Generated by running `npx supabase gen types typescript --local > src/types/supabase-generated.ts` after migrations are applied. Commit this file. Re-generate whenever the schema changes.

---

### 1.4 Utility Helpers

**File:** `src/lib/cn.ts` **[CREATE]**

```typescript
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**File:** `src/lib/formatters.ts` **[CREATE]**

Date, currency, and phone formatters for PT-BR locale. Uses `date-fns`. No business logic — display formatting only.

```typescript
import { format, formatDistanceToNow, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function formatDate(iso: string): string {
  return format(parseISO(iso), 'dd/MM/yyyy', { locale: ptBR })
}

export function formatDateTime(iso: string): string {
  return format(parseISO(iso), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
}

export function formatRelative(iso: string): string {
  return formatDistanceToNow(parseISO(iso), { addSuffix: true, locale: ptBR })
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

export function formatPhone(phone: string): string {
  // Normalizes Brazilian phone numbers to (XX) XXXXX-XXXX
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 13) {  // +55 + DDD + 9 digits
    return `+${digits.slice(0, 2)} (${digits.slice(2, 4)}) ${digits.slice(4, 9)}-${digits.slice(9)}`
  }
  return phone
}
```

---

### 1.5 Global State (Zustand)

**File:** `src/stores/authStore.ts` **[CREATE]**

Holds the authenticated session and profile. Populated from Supabase Auth.

```typescript
// State shape only — no business logic
interface AuthStore {
  session: Session | null
  profile: Profile | null
  organization: Organization | null
  isLoading: boolean
  setSession: (session: Session | null) => void
  setProfile: (profile: Profile | null) => void
  setOrganization: (org: Organization | null) => void
}
```

**File:** `src/stores/uiStore.ts` **[CREATE]**

```typescript
// Controls global UI state: open modals, active conversation, sidebar collapse
interface UIStore {
  isSidebarCollapsed: boolean
  activeConversationId: string | null
  openModal: string | null        // modal name or null
  modalPayload: unknown           // data passed to the open modal
  toggleSidebar: () => void
  setActiveConversation: (id: string | null) => void
  openModalWith: (name: string, payload?: unknown) => void
  closeModal: () => void
}
```

**File:** `src/stores/inboxStore.ts` **[CREATE]**

```typescript
// Inbox filter and sort state
interface InboxStore {
  channelFilter: ChannelType | 'all'
  statusFilter: ConversationStatus | 'mine' | 'all'
  assigneeFilter: string | null
  sortBy: 'newest' | 'oldest' | 'sla_urgency'
  setChannelFilter: (v: ChannelType | 'all') => void
  setStatusFilter: (v: ConversationStatus | 'mine' | 'all') => void
  setAssigneeFilter: (id: string | null) => void
  setSortBy: (v: 'newest' | 'oldest' | 'sla_urgency') => void
}
```

---

### 1.6 TanStack Query Setup

**File:** `src/main.tsx` **[MODIFY]**

Wrap the app with `QueryClientProvider`. Configure stale times appropriate for each data type.

```typescript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,    // 2 minutes default
      retry: 1,
    },
  },
})
```

---

### 1.7 Database Migrations

All RLS policies and schema live here. Never write raw SQL in frontend code.

**File:** `supabase/migrations/001_initial_schema.sql` **[CREATE]**

Create all tables with `organization_id` columns, foreign keys, and indexes.

Tables to create:
- `organizations`
- `profiles` (linked to `auth.users`)
- `teams`
- `team_members`
- `channels`
- `contacts`
- `companies`
- `pipelines`
- `pipeline_stages`
- `deals`
- `conversations`
- `messages`
- `attachments`
- `canned_responses`
- `automations`
- `flows`
- `activities`
- `tags`
- `contact_tags`
- `conversation_tags`
- `deal_tags`
- `audit_logs`
- `custom_fields`
- `custom_field_values`

**File:** `supabase/migrations/002_rls_policies.sql` **[CREATE]**

Enable RLS on every table. Write policies for each role. Pattern:

```sql
-- Enable RLS
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- Select: any authenticated member of the organization
CREATE POLICY "org_members_can_select_contacts"
  ON contacts FOR SELECT
  USING (organization_id = (
    SELECT organization_id FROM profiles WHERE user_id = auth.uid()
  ));

-- Insert: agents and above
CREATE POLICY "agents_can_insert_contacts"
  ON contacts FOR INSERT
  WITH CHECK (
    organization_id = (SELECT organization_id FROM profiles WHERE user_id = auth.uid())
    AND (SELECT role FROM profiles WHERE user_id = auth.uid()) IN ('admin','manager','agent')
  );

-- Update: agents and above
CREATE POLICY "agents_can_update_contacts"
  ON contacts FOR UPDATE
  USING (organization_id = (SELECT organization_id FROM profiles WHERE user_id = auth.uid()))
  WITH CHECK ((SELECT role FROM profiles WHERE user_id = auth.uid()) IN ('admin','manager','agent'));

-- Delete: admin only (soft delete via is_deleted flag preferred)
CREATE POLICY "admins_can_delete_contacts"
  ON contacts FOR DELETE
  USING ((SELECT role FROM profiles WHERE user_id = auth.uid()) = 'admin');
```

Apply equivalent policies for all tables.

**File:** `supabase/migrations/003_seed_defaults.sql` **[CREATE]**

Seed data for new organizations:
- Default pipeline with stages: "Novo Lead", "Qualificação", "Proposta", "Negociação", "Fechado (Ganho)", "Fechado (Perdido)"
- Default canned responses in PT-BR

**File:** `supabase/migrations/004_audit_trigger.sql` **[CREATE]**

DB trigger that writes to `audit_logs` on INSERT/UPDATE/DELETE for sensitive tables (contacts, deals, conversations, messages, profiles, channels).

---

## Priority 2 — Authentication & Onboarding

---

### 2.1 Auth Context

**File:** `src/contexts/AuthContext.tsx` **[MODIFY]**

- Subscribe to `supabase.auth.onAuthStateChange`
- On session established: fetch `profiles` record for the current user
- On profile fetched: fetch `organizations` record for `profile.organization_id`
- Populate Zustand `authStore` with session, profile, organization
- Expose loading state while bootstrapping

```typescript
// What this context does (not full code — implement fully):
// 1. Calls supabase.auth.getSession() on mount
// 2. Sets up onAuthStateChange listener
// 3. For each valid session: SELECT * FROM profiles WHERE user_id = auth.uid()
// 4. For each profile: SELECT * FROM organizations WHERE id = profile.organization_id
// 5. Stores all in authStore
// 6. On sign out: clears authStore, redirects to /login
```

**File:** `src/pages/Auth/LoginPage.tsx` **[MODIFY]**

- Use React Hook Form + Zod for form validation (UX only — server re-validates)
- Call `supabase.auth.signInWithPassword()` — no custom Edge Function needed for basic auth
- Google SSO: call `supabase.auth.signInWithOAuth({ provider: 'google' })`
- On success: redirect to `/inbox`
- On error: show toast with translated error message (PT-BR)
- No business logic — just call Supabase Auth

**File:** `src/pages/Auth/SignupPage.tsx` **[MODIFY]**

- Form: full name, email, password, organization name
- On submit: call `supabase.functions.invoke('create-organization', { body: { fullName, email, password, organizationName } })`
- The Edge Function handles: create auth user, create organization, create profile, seed defaults, send welcome email
- Do NOT call `supabase.auth.signUp()` directly from this form — it must go through the Edge Function for proper multi-tenancy setup

**File:** `src/pages/Auth/ForgotPasswordPage.tsx` **[CREATE]**

- Form: email only
- Call `supabase.auth.resetPasswordForEmail(email)`
- Show confirmation message

**File:** `src/pages/Auth/ResetPasswordPage.tsx` **[CREATE]**

- Form: new password + confirm password
- Call `supabase.auth.updateUser({ password: newPassword })`

---

### 2.2 Onboarding Edge Function

**File:** `supabase/functions/create-organization/index.ts` **[CREATE]**

Receives: `{ fullName, email, password, organizationName }`

Steps (all server-side):
1. Create `auth.users` entry via Admin API (`supabase.auth.admin.createUser`)
2. Insert into `organizations` table
3. Insert into `profiles` table with role `admin`
4. Seed default pipeline and stages (call seed helper)
5. Send welcome email via Resend API
6. Write to `audit_logs`: `action: 'organization_created'`
7. Return `{ organizationId, profileId }` — no secrets returned

Environment variables used (from Supabase secrets, never from frontend):
- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY`

---

### 2.3 Protected Routes

**File:** `src/components/ProtectedRoute.tsx` **[CREATE]**

```typescript
// Renders children only if authenticated + profile loaded
// Redirects to /login if no session
// Redirects to /onboarding if session but no organization
// Renders loading spinner while AuthContext is bootstrapping
```

**File:** `src/App.tsx` **[MODIFY]**

Wrap all authenticated routes with `<ProtectedRoute>`. Add `/login`, `/signup`, `/forgot-password`, `/reset-password` as public routes.

---

## Priority 3 — CRM Core (Contacts, Companies, Deals)

---

### 3.1 Data Fetching Hooks

**File:** `src/hooks/useContacts.ts` **[CREATE]**

Uses TanStack Query. Fetches paginated contacts with filters.

```typescript
export function useContacts(filters: ContactFilters) {
  return useQuery({
    queryKey: ['contacts', filters],
    queryFn: () => fetchContacts(filters),   // calls supabase.from('contacts')
    staleTime: 1000 * 60 * 2,
  })
}

export function useContact(id: string) {
  return useQuery({
    queryKey: ['contact', id],
    queryFn: () => fetchContact(id),
  })
}

export function useCreateContact() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateContactInput) =>
      supabase.from('contacts').insert(data).select().single(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contacts'] }),
  })
}

export function useUpdateContact() { /* similar pattern */ }
export function useDeleteContact() { /* soft delete: set is_deleted = true */ }
export function useMergeContacts() {
  // Calls Edge Function 'merge-contacts' — business logic lives on server
}
```

**File:** `src/hooks/useCompanies.ts` **[CREATE]**

Same pattern as `useContacts`. CRUD + pagination + filters.

**File:** `src/hooks/useDeals.ts` **[CREATE]**

```typescript
export function useDeals(pipelineId: string) { /* fetch deals grouped by stage */ }
export function useCreateDeal() { /* mutation */ }
export function useUpdateDeal() { /* mutation */ }
export function useMoveDeal() {
  // Optimistic update: immediately updates local cache
  // Mutation calls supabase.from('deals').update({ stage_id, stage_order })
  // On error: rollback optimistic update + show toast
}
export function useCloseDeal() { /* sets outcome: 'won' | 'lost' */ }
```

**File:** `src/hooks/usePipelines.ts` **[CREATE]**

Fetch pipelines and their stages for the current organization.

---

### 3.2 Contacts Module

**File:** `src/pages/CRM/ContactsPage.tsx` **[MODIFY]**

- Replace any mock data with `useContacts` hook
- Wire up `SearchBar`, `FilterPanel`, `BulkActionBar`
- Open `ContactDrawer` on row click

**File:** `src/components/CRM/ContactsTable.tsx` **[MODIFY]**

- Use TanStack Query data
- Implement pagination (cursor-based, not offset)
- Add channel badge icons per contact's active conversations
- Virtualize rows when > 200 items (`react-window`)

**File:** `src/components/CRM/ContactDrawer.tsx` **[MODIFY]**

Slide-over showing full contact profile. Sections:
- Profile fields (editable inline via `useUpdateContact`)
- Custom fields (from `custom_field_values` table)
- Attribution badge (if `contact.attribution` present)
- Activity timeline (chronological: messages, deal changes, notes)
- Linked conversations (fetched via `useConversationsByContact`)
- Linked deals (fetched via `useDealsByContact`)
- Internal notes (create via `useCreateNote`)

Animation: Framer Motion `motion.div` with slide-in from right.
```
initial: { x: '100%', opacity: 0 }
animate: { x: 0, opacity: 1 }
exit: { x: '100%', opacity: 0 }
transition: spring { stiffness: 120, damping: 18 }
```

**File:** `src/components/CRM/MergeContactsModal.tsx` **[CREATE]**

- Side-by-side comparison of two contacts
- Radio selects for each field to choose which value survives
- On confirm: call `supabase.functions.invoke('merge-contacts', { body: { survivorId, duplicateId, fieldChoices } })`
- Edge Function handles: data consolidation, conversation re-linking, audit log

**File:** `src/components/CRM/ImportContactsModal.tsx` **[CREATE]**

- Step 1: CSV upload
- Step 2: Column mapping (UI only)
- Step 3: Validation preview (show errors)
- On confirm: call `supabase.functions.invoke('import-contacts', { body: { mappedRows } })`
- Edge Function handles: deduplication, batch insert, audit log

---

### 3.3 Companies Module

**File:** `src/pages/CRM/CompaniesPage.tsx` **[MODIFY]**

Wire up `useCompanies` hook. Same pattern as contacts.

**File:** `src/components/CRM/CompanyDrawer.tsx` **[MODIFY]**

- Inline editable fields via `useUpdateCompany`
- Linked contacts list
- Linked deals summary

---

### 3.4 Deals / Pipeline Module

**File:** `src/pages/CRM/DealsPage.tsx` **[MODIFY]**

Toggle between Kanban board and list view.

**File:** `src/components/CRM/PipelineBoard.tsx` **[MODIFY]**

- Use `dnd-kit` for drag-and-drop
- `DndContext` wraps the board; `SortableContext` per column
- On `onDragEnd`: call `useMoveDeal` mutation with optimistic update
- Framer Motion `AnimatePresence` + `layoutId` for card transitions
- Spring config: `{ stiffness: 200, damping: 28 }`
- Virtualize columns with > 50 cards

**File:** `src/components/CRM/DealCard.tsx` **[MODIFY]**

- Show: title, value (formatted BRL), contact name, expected close date, assigned agent avatar
- Drag state: `scale: 1.03`, elevated shadow, z-index via CSS
- Click: open `DealDrawer`

**File:** `src/components/CRM/DealDrawer.tsx` **[MODIFY]**

- Inline editing via `useUpdateDeal`
- Linked contact and company
- Activity timeline
- Linked conversations
- Tasks (create via `useCreateActivity`)
- Internal notes
- Close deal modal (outcome + reason)

---

## Priority 4 — Channels & Inbox (Real Integrations)

---

### 4.1 WhatsApp Integration

**File:** `supabase/functions/whatsapp-webhook/index.ts` **[CREATE]**

Receives POST from Meta Cloud API (or 360dialog). Handles all three event types:
- `messages`: inbound message — upsert contact by phone, create/find conversation, insert message, trigger automation engine, update conversation.last_message_at
- `statuses`: delivery receipts — update `messages.delivered_at` and `messages.read_at`
- `errors`: log to audit_logs

Security: verify `X-Hub-Signature-256` header using `META_APP_SECRET` from Edge Function secrets. Reject unsigned requests with 401.

Returns 200 immediately (Meta requires < 5s response). Use `waitUntil` for async processing.

```typescript
// Pseudo-structure (implement fully):
export default async function handler(req: Request) {
  // 1. Verify signature
  const signature = req.headers.get('X-Hub-Signature-256')
  if (!verifySignature(signature, await req.text(), META_APP_SECRET)) {
    return new Response('Unauthorized', { status: 401 })
  }

  // 2. Parse event
  const event = await req.json()

  // 3. Process (async, do not block response)
  EdgeRuntime.waitUntil(processWhatsAppEvent(event))

  return new Response('OK', { status: 200 })
}
```

Environment variables (Supabase secrets):
- `META_APP_SECRET`
- `WHATSAPP_API_TOKEN`
- `SUPABASE_SERVICE_ROLE_KEY`

**File:** `supabase/functions/send-message/index.ts` **[CREATE]**

Called by frontend when agent sends a reply. Never call WhatsApp/Instagram APIs directly from frontend.

Receives: `{ conversationId, text, attachmentUrls?, channel, templateId? }`

Steps:
1. Verify caller is authenticated member of the conversation's organization (using JWT from Authorization header)
2. Fetch conversation + channel record
3. Route to correct channel API (WhatsApp, Instagram, etc.) based on `channel.type`
4. On WhatsApp: POST to `https://graph.facebook.com/v18.0/{phoneNumberId}/messages`
5. Insert message into `messages` table with `channel_message_id` from API response
6. Update `conversation.last_message_at`
7. Write audit log
8. Return `{ messageId }`

---

### 4.2 Instagram Integration

**File:** `supabase/functions/instagram-webhook/index.ts` **[CREATE]**

Same structure as `whatsapp-webhook`. Handles Instagram Messenger webhook events.

Verify: `X-Hub-Signature-256` with `META_APP_SECRET`.

Parse `messaging` array from `entry[].messaging[]`. For each event:
- `message`: upsert contact by Instagram PSID, create/find conversation, insert message
- `read`: update read receipts
- `echo`: skip (outbound message echo)

---

### 4.3 Google Business Profile Messaging

**File:** `supabase/functions/google-business-webhook/index.ts` **[CREATE]**

Handles Google Business Messages webhook. Verify using Google's HMAC signature.

Parse event types: `MESSAGE`, `TYPING`, `RECEIPT`.

Same contact/conversation/message upsert pattern as WhatsApp.

---

### 4.4 Inbox Data Hooks

**File:** `src/hooks/useConversations.ts` **[CREATE]**

```typescript
export function useConversations(filters: InboxFilters) {
  return useInfiniteQuery({
    queryKey: ['conversations', filters],
    queryFn: ({ pageParam }) => fetchConversations(filters, pageParam),
    getNextPageParam: (last) => last.nextCursor,
    staleTime: 30_000,   // conversations go stale faster: 30s
  })
}

export function useConversation(id: string) { /* single conversation */ }
export function useMessages(conversationId: string) { /* messages for a conversation */ }
export function useAssignConversation() { /* mutation: assign to agent */ }
export function useUpdateConversationStatus() { /* mutation: open/pending/closed */ }
```

**File:** `src/hooks/useRealtime.ts` **[CREATE]**

Sets up Supabase Realtime subscriptions. Call this in the Inbox layout.

```typescript
export function useInboxRealtime() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const sub = supabase
      .channel('inbox')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
      }, (payload) => {
        // Invalidate or append to conversations query cache
        queryClient.invalidateQueries({ queryKey: ['conversations'] })
        queryClient.invalidateQueries({ queryKey: ['messages', payload.new.conversation_id] })
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'conversations',
      }, (payload) => {
        queryClient.setQueryData(['conversation', payload.new.id], payload.new)
      })
      .subscribe()

    return () => { supabase.removeChannel(sub) }
  }, [queryClient])
}
```

---

### 4.5 Inbox UI

**File:** `src/pages/Inbox/InboxPage.tsx` **[MODIFY]**

- Replace mock data with `useConversations` hook
- Call `useInboxRealtime` for live updates
- Use Zustand `inboxStore` for filter state
- Virtualize the conversation list (`react-window`) for > 200 items

**File:** `src/components/Inbox/ConversationList.tsx` **[MODIFY]**

- Each row: contact name, channel icon, last message preview, SLA badge, timestamp (relative via `formatRelative`), assigned agent avatar
- Framer Motion `AnimatePresence` for row enter/exit:
  ```
  initial: { opacity: 0, y: -6 }
  animate: { opacity: 1, y: 0, transition: { duration: 0.18, ease: [0.22,1,0.36,1] } }
  exit: { opacity: 0, x: -20 }
  ```
- Unread indicator (blue dot)
- SLA breach: red background tint

**File:** `src/components/Inbox/SLABadge.tsx` **[CREATE]**

- Receives `dueAt: string | null` and `isMet: boolean | null`
- Computes time remaining using `date-fns` (display only — SLA logic lives in DB)
- Colors: green (> 50% time remaining), yellow (< 50%), red (breached or < 5 min)

**File:** `src/pages/Inbox/ConversationView.tsx` **[MODIFY]**

- Load conversation + messages via `useConversation` + `useMessages`
- `MessageTimeline`: chronological, virtualized for long threads
- `ReplyComposer`: text input, emoji picker, attachment upload, internal note toggle
- `CustomerProfileSidebar`: contact profile, linked deals, tags
- `ConversationActions` toolbar: assign, status, tag, link to deal

**File:** `src/components/Inbox/ReplyComposer.tsx` **[MODIFY]**

- Textarea with character/size limits appropriate per channel
- Internal note toggle (yellow background when active)
- Attachment upload: calls `supabase.storage.from('attachments').upload()` — gets signed URL, then includes URL in send-message call
- Canned response picker: `/` shortcut opens picker
- On submit: call `supabase.functions.invoke('send-message', { body: { conversationId, text, ... } })`
- Optimistic: append message to local query cache immediately; reconcile on response

**File:** `src/components/Inbox/CannedResponsePicker.tsx` **[CREATE]**

- Triggered by typing `/` in composer
- Fetches `canned_responses` from Supabase, filtered by search term
- On select: replaces shortcut with template text; fills `{{contact.name}}` etc. from conversation context
- Variable filling is display-only: rendered client-side for preview; actual send goes through Edge Function which re-fills from DB

**File:** `src/components/Inbox/MessageTimeline.tsx` **[CREATE]**

- Renders messages with sender bubble (left = contact, right = agent)
- Internal notes: distinct yellow background, "Nota interna" label
- Channel badge on first message
- Read receipt icons (double checkmark, colored on read) — only for channels that support it
- Attachment previews: inline for images, download link for documents

---

## Priority 5 — Automations Engine

---

### 5.1 Automation Execution (Server)

**File:** `supabase/functions/automation-engine/index.ts` **[CREATE]**

Called by DB trigger or webhook functions whenever an automation-triggerable event occurs.

Receives: `{ event: string, payload: Record<string, unknown>, organizationId: string }`

Steps:
1. Fetch all active automations for the organization matching the event type, ordered by `execution_order`
2. For each automation: evaluate all conditions against the payload
3. If conditions pass: execute each action in sequence
4. Log execution result to `automation_execution_logs` table
5. On action error: log failure, continue remaining automations (do not abort)

Action handlers (all server-side):
- `assign_agent`: UPDATE conversations SET assigned_to = ? WHERE id = ?
- `assign_team`: UPDATE conversations SET team_id = ? WHERE id = ?
- `add_tag` / `remove_tag`: INSERT/DELETE in conversation_tags
- `change_status`: UPDATE conversations SET status = ?
- `send_canned_response`: call `send-message` function with canned response body
- `create_deal`: INSERT into deals
- `fire_webhook`: POST to external URL (use `fetch` with timeout)

**File:** `supabase/migrations/005_automation_execution_logs.sql` **[CREATE]**

Table to log each automation execution: `automation_id`, `trigger_event`, `conversation_id`, `outcome`, `error_message`, `executed_at`.

---

### 5.2 Automations UI

**File:** `src/pages/Automations/AutomationsPage.tsx` **[MODIFY]**

Replace mock data with real Supabase queries via `useAutomations` hook.

**File:** `src/hooks/useAutomations.ts` **[CREATE]**

CRUD for automations. On create/update: `supabase.from('automations').insert/update`.

**File:** `src/components/Automations/RuleBuilder.tsx` **[MODIFY]**

- Form with TriggerSelector, ConditionBuilder (dynamic rows), ActionSelector
- Use React Hook Form + Zod for validation
- No business logic — just builds the JSON structure that gets saved to `automations` table

---

## Priority 6 — Stripe Billing

---

### 6.1 Stripe Webhook

**File:** `supabase/functions/stripe-webhook/index.ts` **[CREATE]**

Receives Stripe webhook events. Verifies signature using `STRIPE_WEBHOOK_SECRET`.

Handles:
- `checkout.session.completed`: update `organizations.plan`, `organizations.stripe_subscription_id`
- `customer.subscription.updated`: update `organizations.plan_status`
- `customer.subscription.deleted`: set `organizations.plan_status = 'canceled'`
- `invoice.payment_failed`: set `organizations.plan_status = 'past_due'`, send notification email via Resend
- `invoice.payment_succeeded`: set `organizations.plan_status = 'active'`

All updates to `organizations` table go through service role key (bypass RLS). Write audit log on each event.

**File:** `supabase/functions/create-stripe-checkout/index.ts` **[CREATE]**

Called by frontend when user clicks "Subscribe".

Receives: `{ planId: 'starter' | 'growth' | 'business' }`

Steps:
1. Verify caller is authenticated admin of their organization
2. Fetch or create Stripe customer for the organization
3. Create Stripe Checkout Session with the correct Price ID
4. Return `{ checkoutUrl }` — frontend redirects to this URL
5. Never return raw Stripe API keys to frontend

**File:** `supabase/functions/create-billing-portal/index.ts` **[CREATE]**

Creates a Stripe Billing Portal session URL for managing subscriptions/invoices. Returns `{ portalUrl }`.

---

### 6.2 Billing UI

**File:** `src/pages/Settings/BillingPage.tsx` **[MODIFY]**

- Show current plan from `organization.plan`
- Plan cards: Starter (R$199/mo), Growth (R$599/mo), Business (R$1.499/mo)
- Subscribe: call `supabase.functions.invoke('create-stripe-checkout', ...)` → redirect to `checkoutUrl`
- Manage: call `supabase.functions.invoke('create-billing-portal', ...)` → redirect to `portalUrl`
- Show invoice history (fetch from Stripe via `list-invoices` Edge Function — never call Stripe SDK from frontend)

**File:** `supabase/functions/list-invoices/index.ts` **[CREATE]**

Returns list of invoices for the organization's Stripe customer. Frontend displays them — no financial logic on client.

---

## Priority 7 — Settings

---

### 7.1 Channel Settings

**File:** `src/pages/Settings/ChannelsPage.tsx` **[MODIFY]**

List configured channels. Add/edit/disconnect actions.

**File:** `src/components/Settings/ChannelConfigForm.tsx` **[MODIFY]**

- Per channel type: different credential fields
- Never display raw API keys — show masked values (`****`) after save
- On save: call `supabase.functions.invoke('configure-channel', { body: { channelType, ...config } })`
- Edge Function stores credentials in Supabase secrets (not in the channels table)

**File:** `supabase/functions/configure-channel/index.ts` **[CREATE]**

Receives channel configuration. Steps:
1. Validate credentials by making a test call to the channel API
2. If WhatsApp: verify phone number registration
3. If Instagram/Facebook: verify OAuth token is valid and has required scopes
4. Store credentials in `supabase.functions.secrets` (via Management API)
5. Insert/update `channels` table with non-secret config only
6. Write audit log

**File:** `src/components/Settings/SLAConfigPanel.tsx` **[CREATE]**

- Per-channel: first response time target and resolution time target (in minutes)
- On save: `supabase.from('channels').update({ sla_first_response_minutes, sla_resolution_minutes })`

---

### 7.2 Team Settings

**File:** `src/pages/Settings/TeamPage.tsx` **[MODIFY]**

List team members with role badges. Invite, edit role, deactivate.

**File:** `src/components/Settings/InviteMemberModal.tsx` **[CREATE]**

- Form: email, role
- On submit: call `supabase.functions.invoke('invite-member', { body: { email, role } })`
- Edge Function: create pending invite record, send invitation email via Resend

**File:** `supabase/functions/invite-member/index.ts` **[CREATE]**

1. Verify caller is admin
2. Check email not already a member
3. Create `pending_invites` record
4. Send invitation email via Resend with signed invite link
5. Write audit log

**File:** `src/pages/Settings/RolesPage.tsx` **[MODIFY]**

Display permissions matrix per role. Admin-only page. Currently read-only in Phase 1 (custom role editing is Phase 3).

---

### 7.3 Pipeline Settings

**File:** `src/pages/Settings/PipelinesPage.tsx` **[MODIFY]**

CRUD for pipelines and stages. Drag-to-reorder stages using `dnd-kit`.

**File:** `src/hooks/usePipelineSettings.ts` **[CREATE]**

Mutations for creating, updating, deleting pipelines and stages. On stage delete: check for active deals in that stage first (server validates this too via DB constraint).

---

### 7.4 Custom Fields

**File:** `src/pages/Settings/CustomFieldsPage.tsx` **[MODIFY]**

CRUD for custom fields per entity type (Contact, Company, Deal).

**File:** `src/hooks/useCustomFields.ts` **[CREATE]**

Fetches `custom_fields` and `custom_field_values`. Mutations for create/update/delete.

---

### 7.5 Canned Responses

**File:** `src/pages/Settings/CannedResponsesPage.tsx` **[MODIFY]**

Table + editor for canned responses. Preview renders variables with sample data.

**File:** `src/hooks/useCannedResponses.ts` **[CREATE]**

CRUD for `canned_responses` table.

---

## Priority 8 — Reports

---

**File:** `src/pages/Reports/ReportsPage.tsx` **[MODIFY]**

Global date range picker affects all sub-reports.

**File:** `src/pages/Reports/ConversationVolumeReport.tsx` **[CREATE]**

- Query `conversations` grouped by date + channel
- Chart: Recharts `LineChart` or `BarChart`
- All aggregation happens in a Supabase RPC (stored procedure), not in React

**File:** `src/pages/Reports/AgentPerformanceReport.tsx` **[CREATE]**

- Query per-agent metrics: conversations handled, first response time avg, resolution time avg
- Data from a Supabase RPC (`get_agent_performance_report(start_date, end_date, organization_id)`)

**File:** `src/pages/Reports/PipelineReport.tsx` **[CREATE]**

- Deal count + value by stage, conversion rates, win/loss ratio
- Data from Supabase RPC

**File:** `supabase/migrations/006_report_rpcs.sql` **[CREATE]**

Stored procedures for reports:
- `get_conversation_volume(org_id, start_date, end_date)`
- `get_agent_performance(org_id, start_date, end_date)`
- `get_pipeline_metrics(org_id, pipeline_id, start_date, end_date)`

These RPCs must enforce `organization_id` scope internally.

---

## Priority 9 — LGPD Compliance

---

**File:** `supabase/functions/export-user-data/index.ts` **[CREATE]**

Implements LGPD "right of access". Caller must be admin or the data subject themselves.

Compiles all data for a contact:
- Profile info
- All messages (conversation history)
- All deal records
- All activities
- Attribution data

Returns a signed download URL to a JSON file stored in Supabase Storage. File is deleted after 24h.

**File:** `supabase/functions/delete-user-data/index.ts` **[CREATE]**

Implements LGPD "right to be forgotten". Admin-only.

- Anonymizes contact PII (name → "Anônimo", phone → null, email → null)
- Retains conversation/message records for audit purposes but strips PII
- Marks contact as `is_deleted = true`
- Writes final audit log entry

**File:** `src/pages/Settings/PrivacyPage.tsx` **[CREATE]**

- "Export my data" button (calls `export-user-data`)
- "Delete contact data" (admin only, in ContactDrawer — not here)
- Data retention policy display

---

## Priority 10 — Notifications

**File:** `src/components/NotificationCenter.tsx` **[MODIFY]**

- Subscribe to `supabase.channel('notifications')` for real-time notifications
- Show bell icon with unread count
- Notification types: new conversation assigned, mention in note, SLA breach, deal update

**File:** `src/hooks/useNotifications.ts` **[CREATE]**

Fetches unread notifications from `notifications` table. Marks as read on open.

**File:** `supabase/migrations/007_notifications.sql` **[CREATE]**

`notifications` table: `id`, `organization_id`, `user_id`, `type`, `title`, `body`, `entity_type`, `entity_id`, `is_read`, `created_at`.

---

## Priority 11 — Sentry Error Tracking

**File:** `src/main.tsx` **[MODIFY]**

Initialize Sentry before rendering:

```typescript
import * as Sentry from '@sentry/react'

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.MODE,
  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration({ maskAllText: true }),  // mask PII in replays
  ],
  tracesSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
})
```

Add `VITE_SENTRY_DSN` to `.env.example`.

---

## Complete File Inventory

### New Files to Create

**Types:**
- `src/types/index.ts`
- `src/types/organization.ts`
- `src/types/profile.ts`
- `src/types/contact.ts`
- `src/types/company.ts`
- `src/types/deal.ts`
- `src/types/channel.ts`
- `src/types/conversation.ts`
- `src/types/automation.ts`
- `src/types/audit.ts`
- `src/types/supabase-generated.ts` (auto-generated)

**Stores:**
- `src/stores/authStore.ts`
- `src/stores/uiStore.ts`
- `src/stores/inboxStore.ts`

**Lib:**
- `src/lib/cn.ts`
- `src/lib/formatters.ts`

**Hooks:**
- `src/hooks/useContacts.ts`
- `src/hooks/useCompanies.ts`
- `src/hooks/useDeals.ts`
- `src/hooks/usePipelines.ts`
- `src/hooks/useConversations.ts`
- `src/hooks/useRealtime.ts`
- `src/hooks/useAutomations.ts`
- `src/hooks/useCannedResponses.ts`
- `src/hooks/useCustomFields.ts`
- `src/hooks/usePipelineSettings.ts`
- `src/hooks/useNotifications.ts`

**Components:**
- `src/components/ProtectedRoute.tsx`
- `src/components/CRM/MergeContactsModal.tsx`
- `src/components/CRM/ImportContactsModal.tsx`
- `src/components/Inbox/SLABadge.tsx`
- `src/components/Inbox/CannedResponsePicker.tsx`
- `src/components/Inbox/MessageTimeline.tsx`
- `src/components/Settings/InviteMemberModal.tsx`
- `src/components/Settings/SLAConfigPanel.tsx`

**Pages:**
- `src/pages/Auth/ForgotPasswordPage.tsx`
- `src/pages/Auth/ResetPasswordPage.tsx`
- `src/pages/Reports/ConversationVolumeReport.tsx`
- `src/pages/Reports/AgentPerformanceReport.tsx`
- `src/pages/Reports/PipelineReport.tsx`
- `src/pages/Settings/PrivacyPage.tsx`

**Edge Functions:**
- `supabase/functions/create-organization/index.ts`
- `supabase/functions/whatsapp-webhook/index.ts`
- `supabase/functions/instagram-webhook/index.ts`
- `supabase/functions/google-business-webhook/index.ts`
- `supabase/functions/send-message/index.ts`
- `supabase/functions/automation-engine/index.ts`
- `supabase/functions/configure-channel/index.ts`
- `supabase/functions/invite-member/index.ts`
- `supabase/functions/create-stripe-checkout/index.ts`
- `supabase/functions/create-billing-portal/index.ts`
- `supabase/functions/list-invoices/index.ts`
- `supabase/functions/merge-contacts/index.ts`
- `supabase/functions/import-contacts/index.ts`
- `supabase/functions/export-user-data/index.ts`
- `supabase/functions/delete-user-data/index.ts`

**Migrations:**
- `supabase/migrations/001_initial_schema.sql`
- `supabase/migrations/002_rls_policies.sql`
- `supabase/migrations/003_seed_defaults.sql`
- `supabase/migrations/004_audit_trigger.sql`
- `supabase/migrations/005_automation_execution_logs.sql`
- `supabase/migrations/006_report_rpcs.sql`
- `supabase/migrations/007_notifications.sql`

### Existing Files to Modify

- `package.json`
- `src/main.tsx`
- `src/App.tsx`
- `src/lib/supabase.ts`
- `src/contexts/AuthContext.tsx`
- `src/pages/Auth/LoginPage.tsx`
- `src/pages/Auth/SignupPage.tsx`
- `src/pages/CRM/ContactsPage.tsx`
- `src/pages/CRM/CompaniesPage.tsx`
- `src/pages/CRM/DealsPage.tsx`
- `src/pages/Inbox/InboxPage.tsx`
- `src/pages/Inbox/ConversationView.tsx`
- `src/pages/Automations/AutomationsPage.tsx`
- `src/pages/Reports/ReportsPage.tsx`
- `src/pages/Settings/BillingPage.tsx`
- `src/pages/Settings/ChannelsPage.tsx`
- `src/pages/Settings/TeamPage.tsx`
- `src/pages/Settings/PipelinesPage.tsx`
- `src/pages/Settings/CustomFieldsPage.tsx`
- `src/pages/Settings/CannedResponsesPage.tsx`
- `src/pages/Settings/RolesPage.tsx`
- `src/components/CRM/ContactsTable.tsx`
- `src/components/CRM/ContactDrawer.tsx`
- `src/components/CRM/CompanyDrawer.tsx`
- `src/components/CRM/PipelineBoard.tsx`
- `src/components/CRM/DealCard.tsx`
- `src/components/CRM/DealDrawer.tsx`
- `src/components/Inbox/ConversationList.tsx`
- `src/components/Inbox/ReplyComposer.tsx`
- `src/components/Automations/RuleBuilder.tsx`
- `src/components/Settings/ChannelConfigForm.tsx`
- `src/components/NotificationCenter.tsx`

---

## Environment Variables

**File:** `.env.example` **[CREATE]**

```env
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Sentry (frontend)
VITE_SENTRY_DSN=

# Edge Function secrets (set via: npx supabase secrets set KEY=value)
# SUPABASE_SERVICE_ROLE_KEY=
# STRIPE_SECRET_KEY=
# STRIPE_WEBHOOK_SECRET=
# META_APP_SECRET=
# WHATSAPP_API_TOKEN=
# WHATSAPP_PHONE_NUMBER_ID=
# INSTAGRAM_APP_SECRET=
# GOOGLE_BUSINESS_HMAC_SECRET=
# RESEND_API_KEY=
```

---

## Execution Order Summary

| Step | What | Why |
|---|---|---|
| 1 | Install dependencies | Nothing else can start without packages |
| 2 | Type definitions | All hooks and components depend on shared types |
| 3 | DB migrations (001–004) | Schema must exist before any data query |
| 4 | Supabase client + helpers | All hooks depend on `supabase.ts` and `cn.ts` |
| 5 | Zustand stores | AuthContext and hooks depend on stores |
| 6 | TanStack Query setup in main.tsx | All hooks require QueryClientProvider |
| 7 | AuthContext + ProtectedRoute | All authenticated pages require auth |
| 8 | `create-organization` Edge Function | Signup flow depends on it |
| 9 | Auth pages (Login, Signup, Password) | Users need to get in |
| 10 | CRM hooks + Contact/Company/Deal pages | Core CRM before Inbox |
| 11 | Channel webhooks (WhatsApp, Instagram, GBP) | Real messages before Inbox works |
| 12 | `send-message` Edge Function | Reply composer depends on it |
| 13 | Inbox + Conversation View | Main daily-use feature |
| 14 | `automation-engine` Edge Function + UI | Depends on conversations working |
| 15 | Stripe Edge Functions + Billing UI | Monetization |
| 16 | Channel settings + Team settings | Admin configuration |
| 17 | Reports + RPCs | Analytics |
| 18 | LGPD functions + Privacy page | Compliance |
| 19 | Notifications | Polish |
| 20 | Sentry initialization | Observability |

---

*Last updated: April 2026 | Conversa CRM v1.0 Phase 1 Spec*
