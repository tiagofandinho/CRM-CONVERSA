/*
  # Schema de Workflows de Atendimento (Separado do CRM)

  ## Descricao
  Cria estrutura separada para automacoes do modulo de Atendimento,
  independente das automacoes do CRM.

  ## Novas Tabelas

  1. `service_workflows`
     - Workflows especificos para automacao de atendimento
     - Gatilhos: mensagem recebida, conversa iniciada, tag adicionada, etc

  2. `service_workflow_actions`
     - Acoes especificas de atendimento
     - Tipos: responder, transferir, atribuir agente, adicionar tag, etc

  3. `service_workflow_logs`
     - Log de execucoes dos workflows de atendimento

  4. `service_canned_responses`
     - Respostas rapidas/templates de mensagens

  5. `service_routing_rules`
     - Regras de roteamento de conversas

  ## Seguranca
  - RLS habilitado em todas as tabelas
  - Acesso restrito a membros da organizacao
*/

-- Service Workflows (Atendimento)
CREATE TABLE IF NOT EXISTS service_workflows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  trigger_type text NOT NULL CHECK (trigger_type IN (
    'message_received', 'conversation_started', 'conversation_closed',
    'tag_added', 'tag_removed', 'agent_assigned', 'agent_unassigned',
    'idle_timeout', 'business_hours', 'keyword_match', 'channel_type'
  )),
  trigger_config jsonb DEFAULT '{}',
  conditions jsonb DEFAULT '[]',
  is_active boolean DEFAULT true,
  priority integer DEFAULT 0,
  channels text[] DEFAULT '{}',
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE service_workflows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view service workflows in their organization"
  ON service_workflows FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create service workflows in their organization"
  ON service_workflows FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update service workflows in their organization"
  ON service_workflows FOR UPDATE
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

CREATE POLICY "Users can delete service workflows in their organization"
  ON service_workflows FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Service Workflow Actions
CREATE TABLE IF NOT EXISTS service_workflow_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id uuid NOT NULL REFERENCES service_workflows(id) ON DELETE CASCADE,
  action_type text NOT NULL CHECK (action_type IN (
    'send_message', 'send_template', 'assign_agent', 'assign_team',
    'add_tag', 'remove_tag', 'close_conversation', 'transfer_channel',
    'set_priority', 'add_note', 'trigger_flow', 'webhook',
    'delay', 'send_notification', 'update_contact', 'create_ticket'
  )),
  action_config jsonb NOT NULL DEFAULT '{}',
  position integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE service_workflow_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view service workflow actions in their organization"
  ON service_workflow_actions FOR SELECT
  TO authenticated
  USING (
    workflow_id IN (
      SELECT id FROM service_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create service workflow actions in their organization"
  ON service_workflow_actions FOR INSERT
  TO authenticated
  WITH CHECK (
    workflow_id IN (
      SELECT id FROM service_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can update service workflow actions in their organization"
  ON service_workflow_actions FOR UPDATE
  TO authenticated
  USING (
    workflow_id IN (
      SELECT id FROM service_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  )
  WITH CHECK (
    workflow_id IN (
      SELECT id FROM service_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can delete service workflow actions in their organization"
  ON service_workflow_actions FOR DELETE
  TO authenticated
  USING (
    workflow_id IN (
      SELECT id FROM service_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

-- Service Workflow Logs
CREATE TABLE IF NOT EXISTS service_workflow_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id uuid NOT NULL REFERENCES service_workflows(id) ON DELETE CASCADE,
  conversation_id uuid,
  contact_id uuid,
  trigger_type text NOT NULL,
  trigger_data jsonb DEFAULT '{}',
  actions_executed jsonb DEFAULT '[]',
  status text DEFAULT 'success' CHECK (status IN ('success', 'failed', 'partial', 'skipped')),
  error_message text DEFAULT '',
  execution_time_ms integer DEFAULT 0,
  executed_at timestamptz DEFAULT now()
);

ALTER TABLE service_workflow_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view service workflow logs in their organization"
  ON service_workflow_logs FOR SELECT
  TO authenticated
  USING (
    workflow_id IN (
      SELECT id FROM service_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create service workflow logs in their organization"
  ON service_workflow_logs FOR INSERT
  TO authenticated
  WITH CHECK (
    workflow_id IN (
      SELECT id FROM service_workflows WHERE organization_id IN (
        SELECT organization_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

-- Canned Responses (Respostas Rapidas)
CREATE TABLE IF NOT EXISTS service_canned_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  shortcut text NOT NULL,
  content text NOT NULL,
  category text DEFAULT 'general',
  channels text[] DEFAULT '{}',
  variables jsonb DEFAULT '[]',
  is_active boolean DEFAULT true,
  usage_count integer DEFAULT 0,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(organization_id, shortcut)
);

ALTER TABLE service_canned_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view canned responses in their organization"
  ON service_canned_responses FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create canned responses in their organization"
  ON service_canned_responses FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update canned responses in their organization"
  ON service_canned_responses FOR UPDATE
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

CREATE POLICY "Users can delete canned responses in their organization"
  ON service_canned_responses FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Routing Rules (Regras de Roteamento)
CREATE TABLE IF NOT EXISTS service_routing_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  conditions jsonb NOT NULL DEFAULT '[]',
  action_type text NOT NULL CHECK (action_type IN (
    'assign_agent', 'assign_team', 'round_robin', 'least_busy', 'skill_based'
  )),
  action_config jsonb NOT NULL DEFAULT '{}',
  priority integer DEFAULT 0,
  is_active boolean DEFAULT true,
  channels text[] DEFAULT '{}',
  business_hours_only boolean DEFAULT false,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE service_routing_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view routing rules in their organization"
  ON service_routing_rules FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create routing rules in their organization"
  ON service_routing_rules FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update routing rules in their organization"
  ON service_routing_rules FOR UPDATE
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

CREATE POLICY "Users can delete routing rules in their organization"
  ON service_routing_rules FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Service Settings (Configuracoes de Atendimento por Organizacao)
CREATE TABLE IF NOT EXISTS service_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE UNIQUE,
  business_hours jsonb DEFAULT '{"enabled": false, "timezone": "America/Sao_Paulo", "schedule": {}}',
  auto_assignment boolean DEFAULT false,
  assignment_method text DEFAULT 'round_robin' CHECK (assignment_method IN ('round_robin', 'least_busy', 'manual')),
  idle_timeout_minutes integer DEFAULT 30,
  auto_close_hours integer DEFAULT 24,
  welcome_message text DEFAULT '',
  away_message text DEFAULT '',
  offline_message text DEFAULT '',
  max_concurrent_chats integer DEFAULT 5,
  notification_settings jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE service_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view service settings in their organization"
  ON service_settings FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create service settings in their organization"
  ON service_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update service settings in their organization"
  ON service_settings FOR UPDATE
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

-- Indexes
CREATE INDEX IF NOT EXISTS idx_service_workflows_org ON service_workflows(organization_id);
CREATE INDEX IF NOT EXISTS idx_service_workflows_trigger ON service_workflows(trigger_type);
CREATE INDEX IF NOT EXISTS idx_service_workflows_active ON service_workflows(organization_id, is_active);
CREATE INDEX IF NOT EXISTS idx_service_workflow_actions_workflow ON service_workflow_actions(workflow_id);
CREATE INDEX IF NOT EXISTS idx_service_workflow_logs_workflow ON service_workflow_logs(workflow_id);
CREATE INDEX IF NOT EXISTS idx_service_workflow_logs_conversation ON service_workflow_logs(conversation_id);
CREATE INDEX IF NOT EXISTS idx_service_canned_responses_org ON service_canned_responses(organization_id);
CREATE INDEX IF NOT EXISTS idx_service_canned_responses_shortcut ON service_canned_responses(organization_id, shortcut);
CREATE INDEX IF NOT EXISTS idx_service_routing_rules_org ON service_routing_rules(organization_id);
CREATE INDEX IF NOT EXISTS idx_service_routing_rules_active ON service_routing_rules(organization_id, is_active);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_service_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_service_workflows_updated_at ON service_workflows;
CREATE TRIGGER update_service_workflows_updated_at
  BEFORE UPDATE ON service_workflows
  FOR EACH ROW EXECUTE FUNCTION update_service_updated_at();

DROP TRIGGER IF EXISTS update_service_canned_responses_updated_at ON service_canned_responses;
CREATE TRIGGER update_service_canned_responses_updated_at
  BEFORE UPDATE ON service_canned_responses
  FOR EACH ROW EXECUTE FUNCTION update_service_updated_at();

DROP TRIGGER IF EXISTS update_service_routing_rules_updated_at ON service_routing_rules;
CREATE TRIGGER update_service_routing_rules_updated_at
  BEFORE UPDATE ON service_routing_rules
  FOR EACH ROW EXECUTE FUNCTION update_service_updated_at();

DROP TRIGGER IF EXISTS update_service_settings_updated_at ON service_settings;
CREATE TRIGGER update_service_settings_updated_at
  BEFORE UPDATE ON service_settings
  FOR EACH ROW EXECUTE FUNCTION update_service_updated_at();
