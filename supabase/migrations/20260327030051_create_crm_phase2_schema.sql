/*
  # CRM Phase 2 Schema - Campos Customizados, Workflows e Integrações

  ## Descrição
  Adiciona suporte a campos customizados, automações de workflow, integrações 
  com calendários e sistema de A/B testing para o módulo CRM.

  ## Novas Tabelas

  1. `crm_custom_fields`
     - Define campos customizáveis para deals, contacts e companies
     - Suporta tipos: text, number, date, select, multiselect, checkbox, url, email, phone

  2. `crm_custom_field_values`
     - Armazena os valores dos campos customizados por entidade

  3. `crm_workflows`
     - Define workflows de automação com gatilhos e ações
     - Suporta gatilhos: stage_changed, deal_created, deal_won, deal_lost, value_updated, etc

  4. `crm_workflow_actions`
     - Ações executadas por cada workflow
     - Tipos: send_email, create_activity, update_field, assign_owner, webhook, etc

  5. `crm_workflow_logs`
     - Log de execuções de workflows para auditoria

  6. `crm_calendar_integrations`
     - Configurações de integração com Google Calendar e Outlook

  7. `crm_calendar_events`
     - Eventos sincronizados dos calendários externos

  8. `crm_reports`
     - Relatórios salvos e agendados

  9. `crm_ab_tests`
     - Configurações de A/B tests para componentes

  10. `crm_ab_test_results`
      - Resultados e métricas dos A/B tests

  ## Segurança
  - RLS habilitado em todas as tabelas
  - Acesso restrito a membros da organização
*/

-- Custom Fields Definition
CREATE TABLE IF NOT EXISTS crm_custom_fields (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  entity_type text NOT NULL CHECK (entity_type IN ('deal', 'contact', 'company')),
  name text NOT NULL,
  field_key text NOT NULL,
  field_type text NOT NULL CHECK (field_type IN ('text', 'number', 'date', 'datetime', 'select', 'multiselect', 'checkbox', 'url', 'email', 'phone', 'currency')),
  options jsonb DEFAULT '[]',
  is_required boolean DEFAULT false,
  default_value text DEFAULT '',
  position integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(organization_id, entity_type, field_key)
);

ALTER TABLE crm_custom_fields ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view custom fields in their organization"
  ON crm_custom_fields FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create custom fields in their organization"
  ON crm_custom_fields FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update custom fields in their organization"
  ON crm_custom_fields FOR UPDATE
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

CREATE POLICY "Users can delete custom fields in their organization"
  ON crm_custom_fields FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Custom Field Values
CREATE TABLE IF NOT EXISTS crm_custom_field_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  field_id uuid NOT NULL REFERENCES crm_custom_fields(id) ON DELETE CASCADE,
  entity_id uuid NOT NULL,
  value text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(field_id, entity_id)
);

ALTER TABLE crm_custom_field_values ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view custom field values in their organization"
  ON crm_custom_field_values FOR SELECT
  TO authenticated
  USING (
    field_id IN (
      SELECT id FROM crm_custom_fields WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create custom field values in their organization"
  ON crm_custom_field_values FOR INSERT
  TO authenticated
  WITH CHECK (
    field_id IN (
      SELECT id FROM crm_custom_fields WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can update custom field values in their organization"
  ON crm_custom_field_values FOR UPDATE
  TO authenticated
  USING (
    field_id IN (
      SELECT id FROM crm_custom_fields WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  )
  WITH CHECK (
    field_id IN (
      SELECT id FROM crm_custom_fields WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can delete custom field values in their organization"
  ON crm_custom_field_values FOR DELETE
  TO authenticated
  USING (
    field_id IN (
      SELECT id FROM crm_custom_fields WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

-- Workflows
CREATE TABLE IF NOT EXISTS crm_workflows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  pipeline_id uuid REFERENCES crm_pipelines(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  trigger_type text NOT NULL CHECK (trigger_type IN (
    'stage_changed', 'deal_created', 'deal_won', 'deal_lost', 
    'value_updated', 'activity_completed', 'deal_idle', 'field_updated'
  )),
  trigger_config jsonb DEFAULT '{}',
  is_active boolean DEFAULT true,
  execution_order integer DEFAULT 0,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE crm_workflows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view workflows in their organization"
  ON crm_workflows FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create workflows in their organization"
  ON crm_workflows FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update workflows in their organization"
  ON crm_workflows FOR UPDATE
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

CREATE POLICY "Users can delete workflows in their organization"
  ON crm_workflows FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Workflow Actions
CREATE TABLE IF NOT EXISTS crm_workflow_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id uuid NOT NULL REFERENCES crm_workflows(id) ON DELETE CASCADE,
  action_type text NOT NULL CHECK (action_type IN (
    'send_email', 'create_activity', 'update_field', 'move_stage',
    'assign_owner', 'add_tag', 'remove_tag', 'webhook', 'delay',
    'create_task', 'send_notification', 'update_probability'
  )),
  action_config jsonb NOT NULL DEFAULT '{}',
  position integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE crm_workflow_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view workflow actions in their organization"
  ON crm_workflow_actions FOR SELECT
  TO authenticated
  USING (
    workflow_id IN (
      SELECT id FROM crm_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create workflow actions in their organization"
  ON crm_workflow_actions FOR INSERT
  TO authenticated
  WITH CHECK (
    workflow_id IN (
      SELECT id FROM crm_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can update workflow actions in their organization"
  ON crm_workflow_actions FOR UPDATE
  TO authenticated
  USING (
    workflow_id IN (
      SELECT id FROM crm_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  )
  WITH CHECK (
    workflow_id IN (
      SELECT id FROM crm_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can delete workflow actions in their organization"
  ON crm_workflow_actions FOR DELETE
  TO authenticated
  USING (
    workflow_id IN (
      SELECT id FROM crm_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

-- Workflow Execution Logs
CREATE TABLE IF NOT EXISTS crm_workflow_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id uuid NOT NULL REFERENCES crm_workflows(id) ON DELETE CASCADE,
  deal_id uuid REFERENCES crm_deals(id) ON DELETE SET NULL,
  trigger_type text NOT NULL,
  trigger_data jsonb DEFAULT '{}',
  actions_executed jsonb DEFAULT '[]',
  status text DEFAULT 'success' CHECK (status IN ('success', 'failed', 'partial')),
  error_message text DEFAULT '',
  executed_at timestamptz DEFAULT now()
);

ALTER TABLE crm_workflow_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view workflow logs in their organization"
  ON crm_workflow_logs FOR SELECT
  TO authenticated
  USING (
    workflow_id IN (
      SELECT id FROM crm_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create workflow logs in their organization"
  ON crm_workflow_logs FOR INSERT
  TO authenticated
  WITH CHECK (
    workflow_id IN (
      SELECT id FROM crm_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

-- Calendar Integrations
CREATE TABLE IF NOT EXISTS crm_calendar_integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider text NOT NULL CHECK (provider IN ('google', 'outlook', 'apple')),
  calendar_id text DEFAULT '',
  access_token text DEFAULT '',
  refresh_token text DEFAULT '',
  token_expires_at timestamptz,
  sync_enabled boolean DEFAULT true,
  sync_direction text DEFAULT 'bidirectional' CHECK (sync_direction IN ('inbound', 'outbound', 'bidirectional')),
  last_synced_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, provider)
);

ALTER TABLE crm_calendar_integrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own calendar integrations"
  ON crm_calendar_integrations FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create their own calendar integrations"
  ON crm_calendar_integrations FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own calendar integrations"
  ON crm_calendar_integrations FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own calendar integrations"
  ON crm_calendar_integrations FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Calendar Events
CREATE TABLE IF NOT EXISTS crm_calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  integration_id uuid NOT NULL REFERENCES crm_calendar_integrations(id) ON DELETE CASCADE,
  external_id text NOT NULL,
  activity_id uuid REFERENCES crm_activities(id) ON DELETE SET NULL,
  deal_id uuid REFERENCES crm_deals(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text DEFAULT '',
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  location text DEFAULT '',
  attendees jsonb DEFAULT '[]',
  is_all_day boolean DEFAULT false,
  status text DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'tentative', 'cancelled')),
  last_synced_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(integration_id, external_id)
);

ALTER TABLE crm_calendar_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view calendar events from their integrations"
  ON crm_calendar_events FOR SELECT
  TO authenticated
  USING (
    integration_id IN (
      SELECT id FROM crm_calendar_integrations WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create calendar events in their integrations"
  ON crm_calendar_events FOR INSERT
  TO authenticated
  WITH CHECK (
    integration_id IN (
      SELECT id FROM crm_calendar_integrations WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update calendar events in their integrations"
  ON crm_calendar_events FOR UPDATE
  TO authenticated
  USING (
    integration_id IN (
      SELECT id FROM crm_calendar_integrations WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    integration_id IN (
      SELECT id FROM crm_calendar_integrations WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete calendar events in their integrations"
  ON crm_calendar_events FOR DELETE
  TO authenticated
  USING (
    integration_id IN (
      SELECT id FROM crm_calendar_integrations WHERE user_id = auth.uid()
    )
  );

-- CRM Reports
CREATE TABLE IF NOT EXISTS crm_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  report_type text NOT NULL CHECK (report_type IN (
    'pipeline_performance', 'sales_forecast', 'conversion_funnel',
    'activity_summary', 'owner_performance', 'deal_velocity',
    'win_loss_analysis', 'revenue_by_source', 'custom'
  )),
  config jsonb DEFAULT '{}',
  filters jsonb DEFAULT '{}',
  schedule_enabled boolean DEFAULT false,
  schedule_cron text DEFAULT '',
  schedule_recipients jsonb DEFAULT '[]',
  last_generated_at timestamptz,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE crm_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view reports in their organization"
  ON crm_reports FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create reports in their organization"
  ON crm_reports FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update reports in their organization"
  ON crm_reports FOR UPDATE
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

CREATE POLICY "Users can delete reports in their organization"
  ON crm_reports FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- A/B Tests
CREATE TABLE IF NOT EXISTS crm_ab_tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  component text NOT NULL,
  variants jsonb NOT NULL DEFAULT '[]',
  traffic_split jsonb DEFAULT '{"control": 50, "variant": 50}',
  goal_metric text NOT NULL,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'running', 'paused', 'completed')),
  start_date timestamptz,
  end_date timestamptz,
  winner_variant text,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE crm_ab_tests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view ab tests in their organization"
  ON crm_ab_tests FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create ab tests in their organization"
  ON crm_ab_tests FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update ab tests in their organization"
  ON crm_ab_tests FOR UPDATE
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

CREATE POLICY "Users can delete ab tests in their organization"
  ON crm_ab_tests FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- A/B Test Results
CREATE TABLE IF NOT EXISTS crm_ab_test_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id uuid NOT NULL REFERENCES crm_ab_tests(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id),
  session_id text NOT NULL,
  variant text NOT NULL,
  event_type text NOT NULL,
  event_data jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE crm_ab_test_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view ab test results in their organization"
  ON crm_ab_test_results FOR SELECT
  TO authenticated
  USING (
    test_id IN (
      SELECT id FROM crm_ab_tests WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create ab test results in their organization"
  ON crm_ab_test_results FOR INSERT
  TO authenticated
  WITH CHECK (
    test_id IN (
      SELECT id FROM crm_ab_tests WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

-- Import Templates
CREATE TABLE IF NOT EXISTS crm_import_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  entity_type text NOT NULL CHECK (entity_type IN ('deal', 'contact', 'company')),
  field_mappings jsonb NOT NULL DEFAULT '[]',
  default_values jsonb DEFAULT '{}',
  is_default boolean DEFAULT false,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE crm_import_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view import templates in their organization"
  ON crm_import_templates FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create import templates in their organization"
  ON crm_import_templates FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update import templates in their organization"
  ON crm_import_templates FOR UPDATE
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

CREATE POLICY "Users can delete import templates in their organization"
  ON crm_import_templates FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Import History
CREATE TABLE IF NOT EXISTS crm_import_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  template_id uuid REFERENCES crm_import_templates(id) ON DELETE SET NULL,
  entity_type text NOT NULL,
  file_name text NOT NULL,
  total_rows integer DEFAULT 0,
  imported_rows integer DEFAULT 0,
  failed_rows integer DEFAULT 0,
  errors jsonb DEFAULT '[]',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  started_at timestamptz,
  completed_at timestamptz,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE crm_import_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view import history in their organization"
  ON crm_import_history FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create import history in their organization"
  ON crm_import_history FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update import history in their organization"
  ON crm_import_history FOR UPDATE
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

-- Add tags support to deals
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'crm_deals' AND column_name = 'tags'
  ) THEN
    ALTER TABLE crm_deals ADD COLUMN tags text[] DEFAULT '{}';
  END IF;
END $$;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_crm_custom_fields_org_entity ON crm_custom_fields(organization_id, entity_type);
CREATE INDEX IF NOT EXISTS idx_crm_custom_field_values_field ON crm_custom_field_values(field_id);
CREATE INDEX IF NOT EXISTS idx_crm_custom_field_values_entity ON crm_custom_field_values(entity_id);
CREATE INDEX IF NOT EXISTS idx_crm_workflows_org ON crm_workflows(organization_id);
CREATE INDEX IF NOT EXISTS idx_crm_workflows_trigger ON crm_workflows(trigger_type);
CREATE INDEX IF NOT EXISTS idx_crm_workflow_actions_workflow ON crm_workflow_actions(workflow_id);
CREATE INDEX IF NOT EXISTS idx_crm_workflow_logs_workflow ON crm_workflow_logs(workflow_id);
CREATE INDEX IF NOT EXISTS idx_crm_workflow_logs_deal ON crm_workflow_logs(deal_id);
CREATE INDEX IF NOT EXISTS idx_crm_calendar_integrations_user ON crm_calendar_integrations(user_id);
CREATE INDEX IF NOT EXISTS idx_crm_calendar_events_integration ON crm_calendar_events(integration_id);
CREATE INDEX IF NOT EXISTS idx_crm_calendar_events_activity ON crm_calendar_events(activity_id);
CREATE INDEX IF NOT EXISTS idx_crm_reports_org ON crm_reports(organization_id);
CREATE INDEX IF NOT EXISTS idx_crm_ab_tests_org ON crm_ab_tests(organization_id);
CREATE INDEX IF NOT EXISTS idx_crm_ab_test_results_test ON crm_ab_test_results(test_id);
CREATE INDEX IF NOT EXISTS idx_crm_import_templates_org ON crm_import_templates(organization_id);
CREATE INDEX IF NOT EXISTS idx_crm_import_history_org ON crm_import_history(organization_id);
CREATE INDEX IF NOT EXISTS idx_crm_deals_tags ON crm_deals USING gin(tags);

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_crm_custom_fields_updated_at ON crm_custom_fields;
CREATE TRIGGER update_crm_custom_fields_updated_at
  BEFORE UPDATE ON crm_custom_fields
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();

DROP TRIGGER IF EXISTS update_crm_custom_field_values_updated_at ON crm_custom_field_values;
CREATE TRIGGER update_crm_custom_field_values_updated_at
  BEFORE UPDATE ON crm_custom_field_values
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();

DROP TRIGGER IF EXISTS update_crm_workflows_updated_at ON crm_workflows;
CREATE TRIGGER update_crm_workflows_updated_at
  BEFORE UPDATE ON crm_workflows
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();

DROP TRIGGER IF EXISTS update_crm_calendar_integrations_updated_at ON crm_calendar_integrations;
CREATE TRIGGER update_crm_calendar_integrations_updated_at
  BEFORE UPDATE ON crm_calendar_integrations
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();

DROP TRIGGER IF EXISTS update_crm_calendar_events_updated_at ON crm_calendar_events;
CREATE TRIGGER update_crm_calendar_events_updated_at
  BEFORE UPDATE ON crm_calendar_events
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();

DROP TRIGGER IF EXISTS update_crm_reports_updated_at ON crm_reports;
CREATE TRIGGER update_crm_reports_updated_at
  BEFORE UPDATE ON crm_reports
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();

DROP TRIGGER IF EXISTS update_crm_ab_tests_updated_at ON crm_ab_tests;
CREATE TRIGGER update_crm_ab_tests_updated_at
  BEFORE UPDATE ON crm_ab_tests
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();

DROP TRIGGER IF EXISTS update_crm_import_templates_updated_at ON crm_import_templates;
CREATE TRIGGER update_crm_import_templates_updated_at
  BEFORE UPDATE ON crm_import_templates
  FOR EACH ROW EXECUTE FUNCTION update_crm_updated_at();
