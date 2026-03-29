/*
  # CRM Module - Phase 1 Schema

  ## Description
  Creates the foundational tables for the CRM module including pipelines, stages, 
  deals, companies, and activities management.

  ## New Tables
  1. `crm_pipelines`
     - `id` (uuid, primary key) - Unique identifier
     - `organization_id` (uuid) - References organization
     - `name` (text) - Pipeline name
     - `description` (text) - Optional description
     - `is_default` (boolean) - Whether this is the default pipeline
     - `created_by` (uuid) - User who created the pipeline
     - `created_at` / `updated_at` (timestamptz) - Timestamps

  2. `crm_stages`
     - `id` (uuid, primary key) - Unique identifier
     - `pipeline_id` (uuid) - References pipeline
     - `name` (text) - Stage name
     - `color` (text) - Stage color for visual identification
     - `position` (integer) - Order position in pipeline
     - `deal_probability` (integer) - Win probability percentage (0-100)
     - `is_won` (boolean) - Whether this stage represents a won deal
     - `is_lost` (boolean) - Whether this stage represents a lost deal
     - `created_at` / `updated_at` (timestamptz) - Timestamps

  3. `crm_companies`
     - `id` (uuid, primary key) - Unique identifier
     - `organization_id` (uuid) - References organization
     - `name` (text) - Company name
     - `domain` (text) - Website domain
     - `industry` (text) - Industry sector
     - `size` (text) - Company size category
     - `phone` (text) - Phone number
     - `address` (text) - Physical address
     - `notes` (text) - Additional notes
     - `owner_id` (uuid) - User responsible for this company
     - `created_at` / `updated_at` (timestamptz) - Timestamps

  4. `crm_deals`
     - `id` (uuid, primary key) - Unique identifier
     - `organization_id` (uuid) - References organization
     - `pipeline_id` (uuid) - References pipeline
     - `stage_id` (uuid) - Current stage
     - `contact_id` (uuid) - Primary contact
     - `company_id` (uuid) - Associated company
     - `name` (text) - Deal name/title
     - `value` (numeric) - Deal monetary value
     - `currency` (text) - Currency code (BRL, USD, etc)
     - `expected_close_date` (date) - Expected closing date
     - `probability` (integer) - Win probability
     - `status` (text) - open, won, lost
     - `lost_reason` (text) - Reason if lost
     - `owner_id` (uuid) - User responsible
     - `position` (integer) - Order within stage
     - `created_at` / `updated_at` (timestamptz) - Timestamps

  5. `crm_activities`
     - `id` (uuid, primary key) - Unique identifier
     - `organization_id` (uuid) - References organization
     - `deal_id` (uuid) - Associated deal (optional)
     - `contact_id` (uuid) - Associated contact (optional)
     - `company_id` (uuid) - Associated company (optional)
     - `type` (text) - call, meeting, task, email, note
     - `title` (text) - Activity title
     - `description` (text) - Activity details
     - `due_date` (timestamptz) - When the activity is due
     - `completed_at` (timestamptz) - When completed
     - `is_completed` (boolean) - Completion status
     - `owner_id` (uuid) - User responsible
     - `created_at` / `updated_at` (timestamptz) - Timestamps

  6. `crm_deal_history`
     - `id` (uuid, primary key) - Unique identifier
     - `deal_id` (uuid) - References deal
     - `user_id` (uuid) - User who made the change
     - `action` (text) - Type of action (stage_changed, value_updated, etc)
     - `old_value` (jsonb) - Previous value
     - `new_value` (jsonb) - New value
     - `created_at` (timestamptz) - When the change occurred

  ## Security
  - RLS enabled on all tables
  - Policies restrict access to organization members only
*/

-- CRM Pipelines
CREATE TABLE IF NOT EXISTS crm_pipelines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  is_default boolean DEFAULT false,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE crm_pipelines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view pipelines in their organization"
  ON crm_pipelines FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create pipelines in their organization"
  ON crm_pipelines FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update pipelines in their organization"
  ON crm_pipelines FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete pipelines in their organization"
  ON crm_pipelines FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- CRM Stages
CREATE TABLE IF NOT EXISTS crm_stages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pipeline_id uuid NOT NULL REFERENCES crm_pipelines(id) ON DELETE CASCADE,
  name text NOT NULL,
  color text DEFAULT '#6B7280',
  position integer NOT NULL DEFAULT 0,
  deal_probability integer DEFAULT 0 CHECK (deal_probability >= 0 AND deal_probability <= 100),
  is_won boolean DEFAULT false,
  is_lost boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE crm_stages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view stages in their organization pipelines"
  ON crm_stages FOR SELECT
  TO authenticated
  USING (
    pipeline_id IN (
      SELECT id FROM crm_pipelines WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create stages in their organization pipelines"
  ON crm_stages FOR INSERT
  TO authenticated
  WITH CHECK (
    pipeline_id IN (
      SELECT id FROM crm_pipelines WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can update stages in their organization pipelines"
  ON crm_stages FOR UPDATE
  TO authenticated
  USING (
    pipeline_id IN (
      SELECT id FROM crm_pipelines WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  )
  WITH CHECK (
    pipeline_id IN (
      SELECT id FROM crm_pipelines WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can delete stages in their organization pipelines"
  ON crm_stages FOR DELETE
  TO authenticated
  USING (
    pipeline_id IN (
      SELECT id FROM crm_pipelines WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

-- CRM Companies
CREATE TABLE IF NOT EXISTS crm_companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  domain text DEFAULT '',
  industry text DEFAULT '',
  size text DEFAULT '',
  phone text DEFAULT '',
  address text DEFAULT '',
  notes text DEFAULT '',
  owner_id uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE crm_companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view companies in their organization"
  ON crm_companies FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create companies in their organization"
  ON crm_companies FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update companies in their organization"
  ON crm_companies FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete companies in their organization"
  ON crm_companies FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- CRM Deals
CREATE TABLE IF NOT EXISTS crm_deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  pipeline_id uuid NOT NULL REFERENCES crm_pipelines(id) ON DELETE CASCADE,
  stage_id uuid NOT NULL REFERENCES crm_stages(id) ON DELETE RESTRICT,
  contact_id uuid REFERENCES contacts(id) ON DELETE SET NULL,
  company_id uuid REFERENCES crm_companies(id) ON DELETE SET NULL,
  name text NOT NULL,
  value numeric(15,2) DEFAULT 0,
  currency text DEFAULT 'BRL',
  expected_close_date date,
  probability integer DEFAULT 0 CHECK (probability >= 0 AND probability <= 100),
  status text DEFAULT 'open' CHECK (status IN ('open', 'won', 'lost')),
  lost_reason text DEFAULT '',
  owner_id uuid REFERENCES profiles(id),
  position integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE crm_deals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view deals in their organization"
  ON crm_deals FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create deals in their organization"
  ON crm_deals FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update deals in their organization"
  ON crm_deals FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete deals in their organization"
  ON crm_deals FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- CRM Activities
CREATE TABLE IF NOT EXISTS crm_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  deal_id uuid REFERENCES crm_deals(id) ON DELETE CASCADE,
  contact_id uuid REFERENCES contacts(id) ON DELETE SET NULL,
  company_id uuid REFERENCES crm_companies(id) ON DELETE SET NULL,
  type text NOT NULL CHECK (type IN ('call', 'meeting', 'task', 'email', 'note')),
  title text NOT NULL,
  description text DEFAULT '',
  due_date timestamptz,
  completed_at timestamptz,
  is_completed boolean DEFAULT false,
  owner_id uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE crm_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view activities in their organization"
  ON crm_activities FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create activities in their organization"
  ON crm_activities FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update activities in their organization"
  ON crm_activities FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete activities in their organization"
  ON crm_activities FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- CRM Deal History
CREATE TABLE IF NOT EXISTS crm_deal_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id uuid NOT NULL REFERENCES crm_deals(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id),
  action text NOT NULL,
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE crm_deal_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view deal history in their organization"
  ON crm_deal_history FOR SELECT
  TO authenticated
  USING (
    deal_id IN (
      SELECT id FROM crm_deals WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create deal history in their organization"
  ON crm_deal_history FOR INSERT
  TO authenticated
  WITH CHECK (
    deal_id IN (
      SELECT id FROM crm_deals WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_crm_pipelines_org ON crm_pipelines(organization_id);
CREATE INDEX IF NOT EXISTS idx_crm_stages_pipeline ON crm_stages(pipeline_id);
CREATE INDEX IF NOT EXISTS idx_crm_stages_position ON crm_stages(pipeline_id, position);
CREATE INDEX IF NOT EXISTS idx_crm_companies_org ON crm_companies(organization_id);
CREATE INDEX IF NOT EXISTS idx_crm_companies_owner ON crm_companies(owner_id);
CREATE INDEX IF NOT EXISTS idx_crm_deals_org ON crm_deals(organization_id);
CREATE INDEX IF NOT EXISTS idx_crm_deals_pipeline ON crm_deals(pipeline_id);
CREATE INDEX IF NOT EXISTS idx_crm_deals_stage ON crm_deals(stage_id);
CREATE INDEX IF NOT EXISTS idx_crm_deals_owner ON crm_deals(owner_id);
CREATE INDEX IF NOT EXISTS idx_crm_deals_status ON crm_deals(status);
CREATE INDEX IF NOT EXISTS idx_crm_activities_org ON crm_activities(organization_id);
CREATE INDEX IF NOT EXISTS idx_crm_activities_deal ON crm_activities(deal_id);
CREATE INDEX IF NOT EXISTS idx_crm_activities_owner ON crm_activities(owner_id);
CREATE INDEX IF NOT EXISTS idx_crm_activities_due ON crm_activities(due_date);
CREATE INDEX IF NOT EXISTS idx_crm_deal_history_deal ON crm_deal_history(deal_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_crm_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_crm_pipelines_updated_at ON crm_pipelines;
CREATE TRIGGER update_crm_pipelines_updated_at
  BEFORE UPDATE ON crm_pipelines
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();

DROP TRIGGER IF EXISTS update_crm_stages_updated_at ON crm_stages;
CREATE TRIGGER update_crm_stages_updated_at
  BEFORE UPDATE ON crm_stages
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();

DROP TRIGGER IF EXISTS update_crm_companies_updated_at ON crm_companies;
CREATE TRIGGER update_crm_companies_updated_at
  BEFORE UPDATE ON crm_companies
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();

DROP TRIGGER IF EXISTS update_crm_deals_updated_at ON crm_deals;
CREATE TRIGGER update_crm_deals_updated_at
  BEFORE UPDATE ON crm_deals
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();

DROP TRIGGER IF EXISTS update_crm_activities_updated_at ON crm_activities;
CREATE TRIGGER update_crm_activities_updated_at
  BEFORE UPDATE ON crm_activities
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();
