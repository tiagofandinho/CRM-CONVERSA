# Product Requirements Document — Conversa CRM
**Version:** 1.0
**Date:** April 2026
**Status:** Draft — Pending Review
**Language:** English (canonical source)

---

## 1. Overview

### 1.1 Product Description
Conversa CRM is an integrated omnichannel CRM and communication platform that unifies customer relationship management with multi-channel messaging. Agents manage contacts, companies, and deals through a visual sales pipeline while handling conversations from WhatsApp, Instagram, Facebook Messenger, Email, website live chat, and SMS — all from a single inbox.

The platform enables teams to:
- Link conversations directly to deals and contacts
- Automate routing, follow-ups, and bot flows via a visual Flow Builder
- Attribute leads to marketing campaigns (Meta Ads, UTM/fbclid)
- Maintain complete interaction history across every channel
- Operate as a multi-tenant SaaS with white-label support

Built with LGPD compliance and PT-BR localization as first-class requirements.

### 1.2 Target Market
**Primary:** Small and medium businesses (SMBs) in Brazil that use WhatsApp as their primary sales and support channel — marketing agencies, real estate, healthcare clinics, e-commerce, and service companies.

**Secondary:** Marketing agencies managing multiple client accounts (white-label use case) and sales teams needing a visual CRM with omnichannel context.

**Personas:**
- **Sales Agent:** Manages inbound conversations, qualifies leads, updates deals in the pipeline
- **Support Agent:** Handles customer service across all channels, uses canned responses and bots
- **Sales Manager:** Reviews pipeline performance, assigns conversations, configures automations
- **Administrator:** Connects channels, manages team members, configures the platform
- **Marketing Analyst:** Tracks campaign attribution (Meta Ads), measures lead-to-deal conversion
- **Technical Integrator:** Uses the public API and webhooks to sync with ERP/CRM systems

### 1.3 Unique Value Proposition
Conversa CRM closes the full loop between marketing spend and revenue: it connects Meta Ads campaign data to inbound conversations, links those conversations to sales pipeline deals, and automates the follow-up flow — all in one interface, built for the Brazilian market with WhatsApp as a first-class channel.

---

## 2. Core Architecture Principle: Thin Client, Fat Server

**This principle governs every technical decision in this product. It is non-negotiable.**

### Definition

**Thin Client (React frontend):** Responsible exclusively for rendering the UI, managing user interactions, displaying data received from the server, and providing UX feedback (loading states, optimistic updates, form validation hints). Contains zero business logic.

**Fat Server (Supabase Edge Functions + PostgreSQL + RLS):** Owns all business logic, all security enforcement, all data validation, all third-party API communication, all automation execution, and all audit logging.

### Why this matters for Conversa CRM

This is a multi-tenant SaaS handling sensitive customer data, financial transactions (Stripe), and real-time communications (WhatsApp, Instagram). Business logic in the frontend creates:
- **Security vulnerabilities:** Any user can bypass frontend checks via browser devtools
- **Multi-tenancy leaks:** Client-side permission checks can be manipulated
- **Inconsistency:** Mobile apps, API integrations, and web all need the same logic — it must live once, on the server
- **LGPD violations:** PII processing must be auditable and server-controlled

### Responsibility Matrix

| Concern | Frontend (React) | Server (Edge Functions / DB) |
|---|---|---|
| Render UI | ✅ | ❌ |
| User input validation (UX) | ✅ display only | ✅ enforce here |
| Business rules (SLA, routing, attribution) | ❌ Never | ✅ Always |
| Third-party API calls (WhatsApp, Meta, Stripe) | ❌ Never | ✅ Always |
| Permission / role enforcement | ❌ Never | ✅ RLS + Edge Functions |
| Optimistic UI updates | ✅ | ❌ |
| Audit logging | ❌ Never | ✅ Always |
| Webhook handling | ❌ Never | ✅ Always |
| Sensitive data storage | ❌ Never | ✅ Encrypted at rest |

### Implementation Rule

Every feature must be designed with this question: *"If someone bypassed the frontend entirely and called the server directly, would the system still be secure and correct?"*

The answer must always be **yes**. The server never trusts the client.

---

## 3. Tech Stack (formerly Section 2)

### 2.1 Current Stack (Already Built)
The existing codebase (LegalFlow) provides the UI foundation. **Do not replace — extend and refactor.**

| Layer | Technology | Status |
|---|---|---|
| Frontend Framework | React 18 + TypeScript | ✅ Built |
| Build Tool | Vite | ✅ Built |
| Styling | Tailwind CSS | ✅ Built |
| Icons | Lucide React | ✅ Built |
| Database | Supabase (PostgreSQL) | ✅ Built |
| Auth | Supabase Auth | ✅ Built |
| Real-time | Supabase Realtime | ✅ Built (partial) |

### 2.2 Stack Additions — Phase 1 (MVP Hardening)
These must be added before the product is production-ready:

| Layer | Technology | Reason |
|---|---|---|
| State Management | Zustand | Lightweight global state for UI (modals, sidebar, active conversation) |
| Server State | TanStack Query (React Query) | Caching, background sync, optimistic updates |
| Animations | Framer Motion | Page transitions, inbox list animations, drag feedback |
| Drag & Drop | dnd-kit | Kanban board (deals pipeline), sortable lists |
| Forms | React Hook Form + Zod | Validated forms with TypeScript inference |
| Date Handling | date-fns | Date formatting, SLA calculations |
| Billing | Stripe (via Supabase Edge Functions) | Subscription management for SaaS |
| Email Sending | Resend | Transactional emails (notifications, invites) |
| Error Tracking | Sentry | Production error monitoring |
| Component Library | Radix UI (headless) | Accessible modals, dropdowns, tooltips |

### 2.3 Stack Additions — Phase 2 (Scale)
To be added when active users justify the complexity:

| Layer | Technology | Reason |
|---|---|---|
| Job Queue | Inngest or BullMQ | Background jobs: webhook delivery, bot flow execution, report generation |
| Search | Supabase Full-Text Search → Typesense | Full-text conversation search at scale |
| File Storage | Supabase Storage → Cloudflare R2 | Conversation attachments, voice messages |
| Observability | Sentry + PostHog | Error tracking + product analytics |

### 2.4 Stack — Phase 3 (Enterprise Scale)
Only when the SaaS reaches significant MRR and user volume:

| Layer | Technology | Reason |
|---|---|---|
| Backend API | NestJS (Node.js + TypeScript) | Replace Supabase Edge Functions with structured, testable backend |
| Cache | Redis (Upstash) | Session cache, rate limiting, pub/sub |
| Real-time | Socket.io | Replace Supabase Realtime for high-concurrency messaging |
| Database | Supabase (keep) + read replicas | Supabase is excellent PostgreSQL; add replicas for read-heavy workloads |

### 2.5 Stack Rationale
**Why keep Supabase?** For Phase 1 and 2, Supabase provides auth, database, storage, real-time, and edge functions in one platform. The existing code is built on it. Migration cost at this stage outweighs benefits. Supabase Pro ($25/mo) supports up to 100K MAUs, which is sufficient for launch.

**Why not Next.js?** The existing codebase uses Vite + React Router. Migrating to Next.js at this stage adds cost with minimal benefit (SEO is irrelevant for a SaaS app behind auth). Keep Vite.

**Why Stripe for billing?** Stripe is the only serious option for SaaS subscriptions in 2026. Supabase Edge Functions can handle the webhook integration without a dedicated backend.

---

## 4. Functional Requirements

### 3.1 MoSCoW Prioritization

#### Must Have (Phase 1 — MVP)
- Unified inbox with WhatsApp Business API (real integration)
- Instagram Graph API integration (real integration)
- Google Business Profile Messaging (real integration)
- Facebook Messenger integration
- Contact management with deduplication (phone/email match)
- Companies module linked to contacts
- Deals & Pipeline (Kanban with drag-and-drop)
- Conversation view with reply composer, canned responses, internal notes
- Agent assignment and routing (manual + round-robin)
- Real-time notifications (Supabase Realtime)
- RBAC: Admin, Manager, Agent, Viewer
- SLA tracking per channel
- Multi-tenancy (organizations / workspaces)
- Public REST API with webhooks and JWT auth
- Audit logs (LGPD compliance)
- Supabase Auth (email/password + Google SSO)
- Stripe billing integration (subscription plans)

#### Should Have (Phase 2)
- Flow Builder: visual bot/automation editor (drag nodes, conditions, API calls)
- Meta Ads attribution (fbclid, UTM capture, campaign/adset/ad mapping)
- Activities & Tasks (linked to deals and contacts)
- Google Calendar / Outlook Calendar sync
- Gmail / IMAP email channel
- SMS channel
- Website live chat widget (embeddable)
- Reports & analytics dashboards
- Canned responses with variable placeholders
- White-label (custom domain, logo, colors per organization)
- Automations rule builder (trigger → condition → action)

#### Could Have (Phase 3)
- AI assistant (suggested replies, sentiment analysis, conversation summary)
- A/B testing of bot flows
- Lead scoring
- Zapier / Make integration
- Mobile PWA
- HubSpot / Salesforce sync
- Advanced role permissions matrix

#### Won't Have (Initial Versions)
- Voice/telephony (PSTN/VoIP) native
- Legal case management (processual)
- Ad campaign creation/management inside the platform
- Native mobile app (iOS/Android)

---

## 4. Modules

### 4.1 Contacts

**Description:** A searchable, filterable directory of all customer contacts with full profile details, activity history, channel identities, and linked deals.

**Components:**
- `ContactsTable` — Paginated table: name, email, phone, company, tags, last activity, channel badges
- `SearchBar` — Full-text search across name, email, phone, custom fields
- `FilterPanel` — Filter by tags, company, creation date, channel, custom fields
- `BulkActionBar` — Bulk tag, assign, export, delete
- `ImportExportMenu` — CSV import with field mapping; CSV/Excel export
- `ContactDrawer` — Slide-over: full profile, custom fields, activity timeline, linked conversations, linked deals, notes
- `MergeModal` — Side-by-side merge for duplicate resolution
- `TagManager` — Inline tag editor

**Behaviors:**
- **Create contact:** Form with name, email, phone, company, tags, custom fields; runs deduplication on save (match by email or phone); prompts merge if duplicate found
- **Edit contact:** Inline editing in ContactDrawer; all changes logged to activity timeline
- **Delete contact:** Soft-delete after confirmation; conversation history preserved
- **Merge contacts:** Opens MergeModal; consolidates conversations, deals, notes, tags into surviving record
- **Import contacts:** CSV upload → column mapping → validation → duplicate flagging → batch create/update
- **Export contacts:** Current filtered view as CSV or Excel; LGPD compliant
- **Search contacts:** Real-time filtering as user types; matches name, email, phone, custom fields
- **Link to company:** Associates contact with existing company or creates company inline
- **View conversations:** Expands conversation section in ContactDrawer showing all threads across all channels
- **Add note:** Creates timestamped internal note visible only to team members
- **Channel identity resolution:** When an inbound message cannot be matched, agent is prompted to create new contact or link to existing one

---

### 4.2 Companies

**Description:** An account-level directory of organizations linked to contacts and deals.

**Components:**
- `CompaniesTable` — Name, domain, contact count, open deals, total deal value
- `CompanyDrawer` — Slide-over: details, custom fields, linked contacts, linked deals, activity timeline
- `SearchBar` — Search by name or domain
- `FilterPanel` — Filter by tags, deal stage, creation date, custom fields

**Behaviors:**
- **Create company:** Name, domain, industry, size, custom fields; duplicate domain check
- **Edit company:** Inline editing in CompanyDrawer
- **Delete company:** Soft-delete; linked contacts retain data but lose company association
- **Link contacts:** Associate existing contacts or create new contacts inline
- **View deals:** All deals associated with the company grouped by pipeline stage

---

### 4.3 Deals & Pipeline

**Description:** A visual Kanban board for managing sales opportunities through configurable pipeline stages, with drag-and-drop progression and deal value tracking.

**Components:**
- `PipelineBoard` — Kanban columns per stage; deal cards sortable by value or last activity
- `PipelineSelector` — Dropdown to switch between multiple pipelines
- `DealCard` — Title, value, contact name, company, expected close date, assigned agent avatar
- `DealDrawer` — Slide-over: full deal details, custom fields, linked contacts, linked conversations, activity timeline, tasks, notes
- `DealListView` — Alternative table view with sorting and filtering
- `StageConfigPanel` — Add, rename, reorder, delete stages (in Settings)

**Behaviors:**
- **Create deal:** Title, value, expected close date, pipeline, stage, linked contact/company, custom fields
- **Move deal:** Drag DealCard to different stage column; logs stage transition with timestamp in activity timeline; optimistic UI update with server reconciliation
- **Edit deal:** Opens DealDrawer for inline field editing
- **Close deal:** Mark as won or lost with outcome reason; moves to terminal stage
- **Delete deal:** Soft-delete after confirmation
- **Link conversation to deal:** Associates a conversation thread with a deal; visible in DealDrawer timeline
- **Add task to deal:** Follow-up task with title, due date, assignee
- **Filter pipeline:** By owner, value range, close date, tags, custom fields
- **Switch view:** Toggle between Kanban and table list view

**Drag & Drop Implementation:**
- Library: `dnd-kit` (preferred over react-beautiful-dnd for accessibility and flexibility)
- On drag start: card scales to 1.03, z-index elevated, shadow increases
- On drag end: `onDragEnd` optimistically updates local state → calls API → server reconciliation on failure
- Animation: Framer Motion `AnimatePresence` with `layoutId` for smooth transitions
- Physics: spring config `{ stiffness: 200, damping: 28 }` for organic feel

---

### 4.4 Inbox

**Description:** A unified omnichannel inbox where agents view and manage all inbound conversations from WhatsApp, Instagram, Facebook Messenger, Email, website live chat, Google Business Profile, and SMS in a single queue with assignment, status, and SLA tracking.

**Components:**
- `ConversationList` — Scrollable list: contact name, channel icon, last message preview, timestamp, assigned agent, status badge (open/pending/closed), SLA indicator
- `ChannelFilter` — Tabs/chips: All, WhatsApp, Instagram, Facebook, Email, Web Chat, Google Business, SMS
- `StatusFilter` — Chips: Open, Pending, Closed, Mine
- `AssignmentFilter` — Filter by agent or unassigned
- `SortControls` — Sort by newest, oldest, SLA urgency
- `BulkActionBar` — Multi-select: bulk assign, bulk close, bulk tag
- `SLABadge` — Time remaining or breached indicator

**Behaviors:**
- **View conversations:** Default to "My Open Conversations" on load
- **Filter conversations:** By channel, status, assignee, tags, SLA breach
- **Assign conversation:** Assign or reassign to agent/team; triggers notification to assignee
- **Bulk assign:** Select multiple conversations → assign in one action
- **Open conversation:** Click thread to navigate to Conversation View
- **Mark pending:** Sets status to pending (waiting on customer reply); pauses SLA timer
- **Close conversation:** Sets status to closed; stops SLA timer; archives from active queue
- **Reopen conversation:** Triggered by new inbound message or manual agent action

---

### 4.5 Conversation View

**Description:** Full thread view of a single conversation with message timeline, reply composer, customer profile sidebar, and interaction management tools.

**Components:**
- `MessageTimeline` — Chronological messages: sender, timestamp, channel badge, read receipts (where supported), attachments
- `ReplyComposer` — Rich-text input: channel-appropriate formatting, emoji, attachment upload, channel selector for multi-channel contacts
- `InternalNoteToggle` — Toggle between customer reply and internal-only note (distinct background color)
- `CannedResponsePicker` — Searchable dropdown of templates with auto-filled variable placeholders
- `CustomerProfileSidebar` — Right panel: full contact profile, company, tags, custom fields, linked deals, previous conversations, channel identities
- `ConversationActions` — Toolbar: assign, change status, add tag, link to deal, set SLA, snooze
- `MentionInput` — @mention teammates in internal notes; triggers notification
- `AttachmentPreview` — Inline preview for images, PDFs, audio; download links for other types
- `SLABadge` — Real-time SLA countdown or breach indicator
- `TypingIndicator` — Three-dot animation when customer is typing (where channel supports it)

**Behaviors:**
- **Send reply:** Sends via channel the conversation originated on; appends to MessageTimeline in real-time
- **Send internal note:** Posts team-only note; highlighted distinctly; not sent to customer
- **Mention teammate:** @name in note triggers notification; creates clickable mention link
- **Use canned response:** Selects template; auto-fills variables (contact name, company, deal, agent name); inserts into composer for review before sending
- **Attach file:** Uploads files respecting channel-specific size/format limits
- **Assign conversation:** Changes assigned agent from ConversationActions toolbar
- **Change status:** Toggle open/pending/closed from toolbar
- **Link to deal:** Opens deal search/select modal; associates conversation with deal or creates new deal inline
- **Tag conversation:** Adds tags for categorization and filtering
- **Resolve identity:** Prompts agent to create or link contact when inbound message cannot be matched
- **Switch reply channel:** Selects reply channel from composer selector if contact has multiple channel identities

---

### 4.6 Flow Builder

**Description:** A visual, node-based editor for creating automated conversation flows and bots. Agents build flows by dragging and connecting nodes — no code required.

**Components:**
- `FlowCanvas` — Infinite canvas with nodes, SVG connectors, minimap
- `NodeToolbar` — Draggable node types: Message, Condition, API Call, Wait, Transfer to Human, Send Template, End
- `NodePropertyPanel` — Right-side panel: node content, delay settings, fallback, variable bindings
- `FlowVersionHistory` — Save versions, view history, rollback
- `FlowSimulator` — Test mode: simulate flow execution step-by-step with sample input
- `FlowTemplateMarketplace` — Pre-built flow templates (lead qualification, appointment booking, FAQ)
- `ExecutionCounter` — Live counter on each node showing how many times it has executed

**Node Types:**
| Node | Description |
|---|---|
| Message | Sends a text or media message to the contact |
| Condition | Branches based on variable value, tag, channel, or customer match status |
| API Call | Makes an HTTP request to an external endpoint; maps response to variables |
| Wait | Pauses flow for a set duration before next node |
| Transfer to Human | Assigns conversation to an agent or team queue |
| Send Template | Sends a pre-approved WhatsApp template message |
| End | Terminates the flow |

**Behaviors:**
- **Create flow:** New canvas with start node; save triggers validation
- **Drag node:** Spring physics drag (`stiffness: 400, damping: 30`); snap-to-grid optional
- **Connect nodes:** SVG cubic bezier path; animated stroke-dashoffset on connection creation
- **Edit node:** Click opens NodePropertyPanel; changes auto-saved
- **Simulate flow:** Test mode executes flow step-by-step with highlighted active node
- **Save version:** Manual or auto-save creates version entry with timestamp
- **Rollback:** Restores canvas to a previous version after confirmation
- **Publish flow:** Activates flow for live use on selected channel(s)
- **Trigger flow:** Flows can be triggered by: inbound message keyword match, conversation tag applied, automation rule, or manual agent action from Conversation View

---

### 4.7 Campaign Attribution (Meta Ads)

**Description:** Captures and displays the marketing origin of every lead by linking UTM parameters and Meta Ads data (fbclid, campaign, adset, ad) to contacts and conversations.

**Components:**
- `AttributionTable` — Leads with: contact, channel, fbclid/UTM, campaign name, adset, ad, cost (when available), date
- `AttributionBadge` — Compact badge on ContactDrawer and ConversationView showing campaign origin
- `MetaAdsConnector` — Integration settings for Meta Ads API connection (access token, ad account)
- `CampaignPerformanceChart` — Leads by campaign with conversion rate to closed deals

**Behaviors:**
- **Capture UTM/fbclid:** When a lead arrives via a tracked link (landing page, WhatsApp click-to-chat), UTM parameters and fbclid are captured and stored on the contact
- **Map to Meta Ads:** Using the stored fbclid, the platform queries Meta Ads Insights API to retrieve campaign/adset/ad metadata
- **Display attribution:** Contact drawer and conversation view show the campaign that generated the lead
- **Filter by campaign:** Attribution table can be filtered by campaign, date range, and channel
- **Export attribution data:** Download as CSV for external reporting

---

### 4.8 Activities & Tasks

**Description:** Task management linked to contacts and deals, with calendar integration for scheduling follow-ups and meetings.

**Components:**
- `ActivitiesList` — List/calendar toggle view of all tasks sorted by due date
- `ActivityCard` — Type (call, meeting, task, email), title, due date, linked deal/contact, assignee, status
- `ActivityForm` — Create/edit form with type, title, description, due date, assignee, links
- `CalendarView` — Day/week/month calendar showing scheduled activities
- `CalendarSyncSettings` — Google Calendar and Outlook Calendar OAuth connection

**Behaviors:**
- **Create activity:** Form with type, title, due date, assignee, linked deal/contact
- **Complete activity:** Mark activity as done; logs to deal/contact activity timeline
- **Set reminder:** Configurable reminder (15min, 1h, 1 day) before due date; sends notification
- **Sync to calendar:** Activity appears in connected Google Calendar or Outlook Calendar
- **Drag to reschedule:** Drag activity in calendar view to new time slot
- **View by contact/deal:** Contact drawer and DealDrawer show only activities linked to that record

---

### 4.9 Automations

**Description:** Event-driven rule builder for creating automations that trigger actions based on conversation, CRM, or time events.

**Components:**
- `AutomationsList` — Table of rules: name, trigger event, status (active/inactive), last triggered
- `RuleBuilder` — Visual form: trigger → conditions → actions
- `TriggerSelector` — Events: new conversation, message received, conversation closed, deal created, deal stage changed, contact created, tag added/removed, SLA breached, inactivity timer
- `ConditionBuilder` — Rows with field/operator/value selectors; AND/OR logic
- `ActionSelector` — Actions: assign to agent/team, add tag, remove tag, change status, send canned response, create deal, fire webhook, trigger Flow Builder flow

**Behaviors:**
- **Create automation:** Opens RuleBuilder; saves with active/inactive status
- **Edit automation:** Reopens RuleBuilder for modification
- **Toggle automation:** Activate/deactivate without deleting
- **Delete automation:** Removes after confirmation
- **Test automation:** Dry-run against sample event; shows which actions would fire; does not execute
- **Reorder automations:** Drag to set execution priority when multiple rules match the same event
- **Execution logs:** Each rule shows a log of recent executions with timestamp and outcome

---

### 4.10 Reports

**Description:** Dashboards and exportable charts for pipeline health, agent performance, conversation volume, channel metrics, and campaign attribution.

**Components:**
- `DateRangePicker` — Global time period selector affecting all report widgets
- `PipelineReport` — Deal count and value by stage, conversion rates, average time per stage, win/loss ratio
- `AgentPerformanceReport` — Per-agent: conversations handled, first response time, resolution time, deals closed
- `ConversationVolumeChart` — Time-series by channel
- `SLAComplianceReport` — % conversations meeting SLA by channel and agent
- `ResponseTimeChart` — Average and median first response and resolution time
- `CampaignAttributionReport` — Leads by campaign, cost per lead, conversion to deal

**Behaviors:**
- **View reports:** All charts update to selected date range
- **Filter by agent/team/channel:** Narrow report scope
- **Export report:** Download as CSV or PDF
- **Schedule report:** Email report automatically (daily, weekly, monthly) to selected recipients

---

### 4.11 Settings — Channels

**Components:**
- `ChannelList` — All configured channels: name, type, status, last sync
- `ChannelConfigForm` — Channel-specific setup (credentials, OAuth, phone number, API keys)
- `WebChatWidgetConfig` — Colors, greeting, operating hours, embed code generator
- `SLAConfigPanel` — First response time and resolution time targets per channel

**Supported Channels:**
| Channel | Integration Method |
|---|---|
| WhatsApp | Meta Cloud API / 360dialog / Twilio |
| Instagram | Instagram Graph API |
| Facebook Messenger | Facebook Messenger API |
| Google Business Profile | Google Business Messages API |
| Email | Gmail API / IMAP-SMTP |
| SMS | Twilio / Zenvia |
| Website Chat | Custom embeddable widget (JS snippet) |

**Behaviors:**
- **Add channel:** Walks through OAuth or credential setup; validates connection; activates ingestion
- **Edit channel:** Modify credentials or settings for existing channel
- **Disconnect channel:** Stops new message ingestion; preserves existing conversations
- **Test connection:** Sends test ping or validates credentials
- **Configure SLAs:** Set first response and resolution time targets per channel
- **Configure web chat:** Customize appearance; generate embed code snippet

---

### 4.12 Settings — Custom Fields

**Components:**
- `CustomFieldsList` — Table grouped by entity: Contact, Company, Deal
- `CustomFieldForm` — Create/edit: name, type (text, number, date, dropdown, checkbox, URL), entity, required flag, default value

**Behaviors:**
- **Create custom field:** Immediately appears on all relevant forms and drawers
- **Edit custom field:** Changes propagate to all existing records
- **Delete custom field:** Removes after confirmation; existing data archived but hidden
- **Reorder custom fields:** Drag to set display order on forms

---

### 4.13 Settings — Pipelines

**Components:**
- `PipelineList` — All pipelines: name, stage count, active deal count
- `PipelineEditor` — Create/edit pipeline with ordered stages (name, type: active/won/lost, color)

**Behaviors:**
- **Create pipeline:** Name + initial stages
- **Edit pipeline:** Modify name or stages; existing deals stay in current stage
- **Delete pipeline:** Requires moving or closing all active deals first
- **Add/reorder/delete stage:** Drag-and-drop stage management

---

### 4.14 Settings — Canned Responses

**Components:**
- `CannedResponseList` — Searchable table: title, shortcut code, category, last modified
- `CannedResponseEditor` — Rich-text editor with variable placeholders: `{{contact.name}}`, `{{deal.value}}`, `{{agent.name}}`, `{{company.name}}`

**Behaviors:**
- **Create response:** Title, shortcut, category, body with variables
- **Edit/delete response:** Standard CRUD
- **Preview response:** Renders with sample data filling placeholders
- **Use in composer:** Type `/` + shortcut or open CannedResponsePicker; variables auto-filled from current conversation context

---

### 4.15 Settings — Team & Roles

**Components:**
- `TeamList` — Teams with name, member count, assigned channels
- `TeamEditor` — Create/edit team with members and channel assignments
- `RolePermissionsMatrix` — Permissions per role: view contacts, edit deals, manage automations, access reports, configure settings
- `RoutingRulesPanel` — Auto-assignment strategy: round-robin, least-busy, skill-based, manual

**Roles:**
| Role | Description |
|---|---|
| Admin | Full access to all settings, billing, and data |
| Manager | Access to reports, automations, team management; cannot access billing |
| Agent | Inbox, contacts, deals; no settings access |
| Viewer | Read-only access to contacts, deals, and reports |

**Behaviors:**
- **Create team:** Name, members, channel assignments
- **Configure routing:** Set auto-assignment strategy per channel or globally
- **Edit role permissions:** Adjust permission set for Agent and Manager via the matrix
- **Invite member:** Send email invitation; member joins the organization workspace

---

### 4.16 Settings — Billing

**Components:**
- `SubscriptionPanel` — Current plan, next billing date, usage metrics (agents, contacts, conversations/mo)
- `PlanSelector` — Available plans with feature comparison
- `PaymentMethodForm` — Stripe-powered card input
- `InvoiceHistory` — Past invoices with download links

**Behaviors:**
- **Subscribe to plan:** Stripe Checkout flow; webhook updates organization plan tier
- **Upgrade/downgrade:** Prorated billing via Stripe
- **Cancel subscription:** Cancels at end of billing period; organization enters read-only mode
- **View invoices:** Download PDF invoices

---

## 5. User Flows

### Flow 1: Inbound Conversation to Deal
1. New WhatsApp message arrives → appears in Inbox
2. Agent opens conversation → Conversation View loads
3. Contact identity resolved (existing contact matched by phone or new contact created)
4. Agent replies; campaign attribution badge shows (Meta Ads campaign if applicable)
5. Agent links conversation to existing deal or creates new deal inline
6. Agent moves deal to appropriate pipeline stage
7. Activity created for follow-up; SLA timer running

### Flow 2: Contact Import and Outreach
1. Manager imports CSV → field mapping → duplicate review → contacts created
2. Manager bulk-tags contacts (e.g., "Lead-April-2026")
3. Automation rule triggers: tag "Lead-April-2026" added → assign to agent + send welcome canned response
4. Agent opens conversation and replies

### Flow 3: Bot Flow Qualification
1. Inbound message received on WhatsApp
2. Automation checks: no existing contact match → triggers Flow Builder "Lead Qualification" flow
3. Bot sends greeting message node → customer replies with name
4. Condition node checks if existing contact → No → creates contact
5. Condition node asks for area of interest → branches to appropriate agent team
6. Transfer to Human node assigns conversation to correct team queue

### Flow 4: Campaign Attribution Review
1. Manager opens Reports → Campaign Attribution Report
2. Selects date range (last 30 days) and Meta Ads campaign
3. Views leads generated, conversations handled, deals created, deals closed
4. Exports CSV for stakeholder presentation

### Flow 5: Channel Setup
1. Admin goes to Settings → Channels
2. Adds WhatsApp channel via 360dialog: enters API key, phone number
3. Tests connection (sends test message)
4. Configures SLA: 5-minute first response target
5. Configures routing: round-robin among support team agents
6. First inbound message arrives and is auto-assigned

### Flow 6: Automation-Driven Assignment
1. Manager creates automation: Trigger = new conversation on Instagram; Condition = business hours = false; Action = send canned response "We'll respond during business hours"
2. Manager creates second automation: Trigger = new conversation; Condition = tag = "VIP"; Action = assign to senior agent team
3. Automations go live; new conversations are handled without manual intervention

---

## 6. Non-Functional Requirements

### 6.1 Performance
- UI interactions (open conversation, move deal card): apparent latency < 100ms via optimistic updates
- Real-time message delivery: < 2s end-to-end (channel API → Supabase Realtime → UI)
- Inbox list virtualization for > 200 conversations
- Pipeline Kanban virtualization for columns with > 50 cards
- API response time: < 500ms for 95th percentile

### 6.2 Security & Compliance
- Authentication: Supabase Auth (email/password, Google SSO); 2FA via TOTP
- Authorization: Row Level Security (RLS) on all Supabase tables; RBAC enforced in application layer
- Data encryption: TLS 1.3 in transit; AES-256 at rest for PII fields
- LGPD compliance: consent management, data export endpoint, data deletion (right to be forgotten), data retention policies per organization
- Audit logs: immutable log of all user actions with timestamp, user ID, action type, affected record ID
- Rate limiting: API endpoints rate-limited per organization tier
- Multi-tenancy isolation: all database queries scoped to organization ID via RLS

### 6.3 Availability
- Target: 99.5% uptime for Phase 1 (Supabase Pro SLA)
- Target: 99.9% uptime for Phase 2 (dedicated infrastructure)
- Graceful degradation: if channel API is down, new messages are queued; existing conversations remain accessible

### 6.4 Scalability
- Database: Supabase PostgreSQL scales to millions of rows; add read replicas at Phase 3
- Real-time: Supabase Realtime supports thousands of concurrent connections; migrate to Socket.io at Phase 3
- Job processing: Edge Functions for Phase 1; BullMQ + Redis for Phase 2 (webhook delivery, flow execution)
- Storage: Supabase Storage for Phase 1 (conversation attachments); Cloudflare R2 for Phase 2

### 6.5 Localization
- Default language: Portuguese (Brazil) — PT-BR
- Date/time: Brazilian timezone (America/Sao_Paulo default per organization)
- Currency: BRL (R$) as default
- Phone numbers: +55 Brazilian format with country code handling

---

## 7. Design System

### 7.1 Color Palette
| Token | Value | Usage |
|---|---|---|
| Primary | `#0B5FFF` | CTAs, active state, links |
| Primary Dark | `#0A4FD9` | Hover state for primary |
| Success | `#12B886` | Status positive, resolved conversations |
| Warning | `#FFB020` | SLA alerts, pending status |
| Danger | `#E53935` | Errors, delete actions |
| Text Primary | `#111827` | Main body text |
| Text Secondary | `#6B7280` | Labels, captions, metadata |
| Surface | `#FFFFFF` | Cards, modals, drawers |
| Background | `#F7FAFC` | Page background |
| Border | `#E5E7EB` | Dividers, card borders |
| Shadow | `rgba(2,6,23,0.08)` | Cards, popovers |

### 7.2 Typography
- **Font Family:** Inter (primary, all weights)
- **Scale:**
  - Page title (H1): 28–32px, weight 700
  - Section title (H2): 22–24px, weight 600
  - Card title (H3): 16–18px, weight 600
  - Body: 14–16px, weight 400
  - Label/Caption: 12px, weight 400–500

### 7.3 Animation Principles
- Use `transform` and `opacity` only (GPU-accelerated; never animate `width`, `height`, `top`, `left` directly)
- Respect `prefers-reduced-motion`: all animations must be disabled when this media query is active
- Microinteractions: 80–150ms, `ease-out`
- Layout transitions: 200–350ms, `cubic-bezier(0.22, 1, 0.36, 1)`
- Spring animations: `{ stiffness: 300, damping: 30 }` for modals/drawers; `{ stiffness: 400, damping: 28 }` for drag

### 7.4 Key Animation Implementations

**Inbox list item (enter/exit):**
```
initial: { opacity: 0, y: -6 }
animate: { opacity: 1, y: 0, transition: { duration: 0.18, ease: [0.22,1,0.36,1] } }
exit: { opacity: 0, x: -20 }
```

**Slide-over drawer:**
```
initial: { x: 20, opacity: 0 }
animate: { x: 0, opacity: 1, transition: spring { stiffness: 120, damping: 18 } }
exit: { x: 20, opacity: 0 }
```

**New message pulse:**
```
animate: { scale: [1, 1.03, 1], transition: spring { stiffness: 600, damping: 18 } }
```

**Kanban card drag:**
```
Framer Motion drag + dnd-kit sensor; card scale: 1.03 + shadow on drag; spring snap on drop
```

### 7.5 Recommended Libraries
| Library | Purpose |
|---|---|
| Framer Motion | All React animations, AnimatePresence, layoutId, gestures |
| dnd-kit | Kanban drag-and-drop, sortable lists |
| Radix UI | Accessible headless components (dialogs, dropdowns, tooltips) |
| react-window | Virtualization for inbox list and contacts table |
| Recharts | Dashboard charts and reports |
| FullCalendar | Activities calendar view |

---

## 8. Roadmap

### Phase 1 — MVP (Months 1–3)
**Goal:** Paying customers using the product in production.

- Real WhatsApp Business API integration (360dialog or Meta Cloud API)
- Real Instagram Graph API integration
- Google Business Profile Messaging
- Full Contact + Company + Deals/Pipeline modules
- Unified Inbox with Conversation View
- RBAC (Admin, Manager, Agent)
- Canned responses
- Basic automations (assign, tag, status change)
- SLA tracking
- Stripe billing (3 plans: Starter, Growth, Business)
- Multi-tenancy (organization workspaces)
- LGPD compliance (audit logs, data export, RLS)
- Supabase Realtime notifications
- Basic reports (conversation volume, agent performance)

### Phase 2 — Growth (Months 4–8)
**Goal:** Expand channels and advanced features; reduce churn with power features.

- Flow Builder (visual bot editor) with WhatsApp support
- Meta Ads attribution (fbclid/UTM + Meta Ads Insights API)
- Facebook Messenger channel
- Email channel (Gmail + IMAP)
- SMS channel
- Website live chat widget (embeddable)
- Activities & Tasks with calendar sync (Google + Outlook)
- Advanced automations (flow triggers, API call actions)
- White-label (custom domain, logo, colors)
- Advanced reports (campaign attribution, SLA compliance)
- Inngest/BullMQ for background job processing
- PWA (Progressive Web App) for mobile agents

### Phase 3 — Scale (Months 9–18)
**Goal:** Enterprise accounts, marketplace, AI features.

- AI assistant: suggested replies, sentiment analysis, conversation summary (Claude API)
- A/B testing for bot flows
- Zapier/Make connector
- HubSpot and Salesforce sync
- Multi-language support (Spanish)
- NestJS backend migration for complex business logic
- Redis (Upstash) for caching and rate limiting
- Socket.io for high-concurrency real-time
- Plugin/connector marketplace
- Native mobile app (React Native)
- Advanced RBAC with custom permission sets

---

## 9. Open Questions

1. **Niche vs. horizontal:** Will we go to market focused on a specific vertical (e.g., agencies + WhatsApp-heavy businesses) or position as fully horizontal from day one?
2. **WhatsApp provider:** Use Meta Cloud API directly or go through a BSP (360dialog, Twilio, Zenvia)? 360dialog has lower cost for Brazil; Meta Cloud API has no per-message fees but requires more setup.
3. **Supabase vs. backend:** At what MAU count do we trigger the NestJS migration? Proposed threshold: 1,000 MAU or when Edge Function limitations block a feature.
4. **Pricing:** Proposed tiers — Starter (2 agents, 3 channels, R$199/mo), Growth (10 agents, all channels, R$599/mo), Business (unlimited agents, white-label, R$1.499/mo). To be validated.
5. **Flow Builder:** Build custom from scratch or use a library like React Flow / XY Flow?
6. **AI assistant:** Use Anthropic Claude API or OpenAI? Budget and response quality trade-off.

---

*Document compiled from 4 source PRDs and stack research. Next step: create AGENTS.md for Antigravity, then SPEC.md for implementation planning.*
