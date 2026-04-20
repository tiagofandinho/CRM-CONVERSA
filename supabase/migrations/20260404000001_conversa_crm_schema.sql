/*
  # Conversa CRM — Schema Phase 1

  Adiciona/atualiza tabelas para o Conversa CRM:
  - Atualiza roles para admin/manager/agent/viewer
  - Adiciona campos faltantes em organizations e profiles
  - Cria tabelas: pipelines, pipeline_stages, deals, canned_responses,
    automations, automation_execution_logs, notifications, pending_invites
*/

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Atualizar constraint de role em profiles (LegalFlow → Conversa CRM)
ALTER TABLE profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('admin', 'manager', 'agent', 'viewer'));

-- Adicionar campos faltantes em organizations
ALTER TABLE organizations
  ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'starter'
    CHECK (plan IN ('starter', 'growth', 'business')),
  ADD COLUMN IF NOT EXISTS plan_status text NOT NULL DEFAULT 'trialing'
    CHECK (plan_status IN ('active', 'trialing', 'past_due', 'canceled')),
  ADD COLUMN IF NOT EXISTS stripe_customer_id text,
  ADD COLUMN IF NOT EXISTS stripe_subscription_id text,
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS primary_color text,
  ADD COLUMN IF NOT EXISTS custom_domain text,
  ADD COLUMN IF NOT EXISTS timezone text NOT NULL DEFAULT 'America/Sao_Paulo',
  ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'pt-BR';

-- Adicionar campos faltantes em profiles
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

-- Atualizar user_id para apontar para o id (são iguais neste schema)
UPDATE profiles SET user_id = id WHERE user_id IS NULL;

-- =====================================================
-- COMPANIES
-- =====================================================
CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  domain text,
  industry text,
  size text,
  phone text,
  address text,
  notes text,
  owner_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS companies_org_idx ON companies(organization_id);

-- =====================================================
-- PIPELINES
-- =====================================================
CREATE TABLE IF NOT EXISTS pipelines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE pipelines ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS pipelines_org_idx ON pipelines(organization_id);

-- =====================================================
-- PIPELINE STAGES
-- =====================================================
CREATE TABLE IF NOT EXISTS pipeline_stages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pipeline_id uuid NOT NULL REFERENCES pipelines(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL DEFAULT 'active' CHECK (type IN ('active', 'won', 'lost')),
  color text NOT NULL DEFAULT '#6B7280',
  "order" integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE pipeline_stages ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS pipeline_stages_pipeline_idx ON pipeline_stages(pipeline_id);

-- =====================================================
-- DEALS
-- =====================================================
CREATE TABLE IF NOT EXISTS deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title text NOT NULL,
  value numeric(15,2),
  currency text NOT NULL DEFAULT 'BRL',
  pipeline_id uuid NOT NULL REFERENCES pipelines(id) ON DELETE CASCADE,
  stage_id uuid NOT NULL REFERENCES pipeline_stages(id),
  stage_order integer NOT NULL DEFAULT 0,
  contact_id uuid REFERENCES contacts(id) ON DELETE SET NULL,
  company_id uuid REFERENCES companies(id) ON DELETE SET NULL,
  assigned_to uuid REFERENCES profiles(id) ON DELETE SET NULL,
  expected_close_date date,
  outcome text CHECK (outcome IN ('won', 'lost')),
  outcome_reason text,
  tags text[] NOT NULL DEFAULT '{}',
  custom_fields jsonb NOT NULL DEFAULT '{}',
  is_deleted boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE deals ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS deals_org_idx ON deals(organization_id);
CREATE INDEX IF NOT EXISTS deals_pipeline_idx ON deals(pipeline_id);
CREATE INDEX IF NOT EXISTS deals_stage_idx ON deals(stage_id);
CREATE INDEX IF NOT EXISTS deals_contact_idx ON deals(contact_id);

-- =====================================================
-- CANNED RESPONSES (Respostas rápidas)
-- =====================================================
CREATE TABLE IF NOT EXISTS canned_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title text NOT NULL,
  shortcut text NOT NULL,
  body text NOT NULL,
  category text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE canned_responses ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS canned_responses_org_idx ON canned_responses(organization_id);

-- =====================================================
-- AUTOMATIONS
-- =====================================================
CREATE TABLE IF NOT EXISTS automations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  trigger_event text NOT NULL,
  conditions jsonb NOT NULL DEFAULT '[]',
  actions jsonb NOT NULL DEFAULT '[]',
  execution_order integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE automations ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS automations_org_event_idx ON automations(organization_id, trigger_event);

-- =====================================================
-- AUTOMATION EXECUTION LOGS
-- =====================================================
CREATE TABLE IF NOT EXISTS automation_execution_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  automation_id uuid REFERENCES automations(id) ON DELETE SET NULL,
  trigger_event text NOT NULL,
  conversation_id uuid REFERENCES conversations(id) ON DELETE SET NULL,
  outcome text NOT NULL DEFAULT 'success' CHECK (outcome IN ('success', 'error')),
  error_message text,
  executed_at timestamptz DEFAULT now()
);

ALTER TABLE automation_execution_logs ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS exec_logs_automation_idx ON automation_execution_logs(automation_id);

-- =====================================================
-- NOTIFICATIONS
-- =====================================================
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  entity_type text,
  entity_id uuid,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS notifications_user_idx ON notifications(user_id, is_read);

-- =====================================================
-- PENDING INVITES
-- =====================================================
CREATE TABLE IF NOT EXISTS pending_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'agent' CHECK (role IN ('admin', 'manager', 'agent', 'viewer')),
  invited_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  token text UNIQUE NOT NULL DEFAULT replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '7 days',
  accepted_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE pending_invites ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS pending_invites_org_idx ON pending_invites(organization_id);
CREATE INDEX IF NOT EXISTS pending_invites_token_idx ON pending_invites(token);
