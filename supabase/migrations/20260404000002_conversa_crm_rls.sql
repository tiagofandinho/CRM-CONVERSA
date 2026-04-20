/*
  # Conversa CRM — RLS Policies Phase 1

  Políticas de segurança para todas as novas tabelas.
  Padrão: membros da organização podem ler/escrever; admins podem deletar.
*/

-- Helper function: pega organization_id do usuário logado
CREATE OR REPLACE FUNCTION get_user_org_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT organization_id FROM profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- Helper function: pega o role do usuário logado
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- =====================================================
-- PIPELINES
-- =====================================================
CREATE POLICY "org_members_select_pipelines" ON pipelines
  FOR SELECT USING (organization_id = get_user_org_id());

CREATE POLICY "agents_insert_pipelines" ON pipelines
  FOR INSERT WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_role() IN ('admin', 'manager')
  );

CREATE POLICY "agents_update_pipelines" ON pipelines
  FOR UPDATE USING (organization_id = get_user_org_id())
  WITH CHECK (get_user_role() IN ('admin', 'manager'));

CREATE POLICY "admins_delete_pipelines" ON pipelines
  FOR DELETE USING (
    organization_id = get_user_org_id()
    AND get_user_role() = 'admin'
  );

-- =====================================================
-- PIPELINE STAGES
-- =====================================================
CREATE POLICY "org_members_select_stages" ON pipeline_stages
  FOR SELECT USING (
    pipeline_id IN (SELECT id FROM pipelines WHERE organization_id = get_user_org_id())
  );

CREATE POLICY "managers_insert_stages" ON pipeline_stages
  FOR INSERT WITH CHECK (
    pipeline_id IN (SELECT id FROM pipelines WHERE organization_id = get_user_org_id())
    AND get_user_role() IN ('admin', 'manager')
  );

CREATE POLICY "managers_update_stages" ON pipeline_stages
  FOR UPDATE USING (
    pipeline_id IN (SELECT id FROM pipelines WHERE organization_id = get_user_org_id())
  )
  WITH CHECK (get_user_role() IN ('admin', 'manager'));

CREATE POLICY "admins_delete_stages" ON pipeline_stages
  FOR DELETE USING (
    pipeline_id IN (SELECT id FROM pipelines WHERE organization_id = get_user_org_id())
    AND get_user_role() = 'admin'
  );

-- =====================================================
-- DEALS
-- =====================================================
CREATE POLICY "org_members_select_deals" ON deals
  FOR SELECT USING (organization_id = get_user_org_id());

CREATE POLICY "agents_insert_deals" ON deals
  FOR INSERT WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_role() IN ('admin', 'manager', 'agent')
  );

CREATE POLICY "agents_update_deals" ON deals
  FOR UPDATE USING (organization_id = get_user_org_id())
  WITH CHECK (get_user_role() IN ('admin', 'manager', 'agent'));

CREATE POLICY "admins_delete_deals" ON deals
  FOR DELETE USING (
    organization_id = get_user_org_id()
    AND get_user_role() = 'admin'
  );

-- =====================================================
-- CANNED RESPONSES
-- =====================================================
CREATE POLICY "org_members_select_canned" ON canned_responses
  FOR SELECT USING (organization_id = get_user_org_id());

CREATE POLICY "agents_insert_canned" ON canned_responses
  FOR INSERT WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_role() IN ('admin', 'manager', 'agent')
  );

CREATE POLICY "agents_update_canned" ON canned_responses
  FOR UPDATE USING (organization_id = get_user_org_id())
  WITH CHECK (get_user_role() IN ('admin', 'manager', 'agent'));

CREATE POLICY "admins_delete_canned" ON canned_responses
  FOR DELETE USING (
    organization_id = get_user_org_id()
    AND get_user_role() IN ('admin', 'manager')
  );

-- =====================================================
-- AUTOMATIONS
-- =====================================================
CREATE POLICY "org_members_select_automations" ON automations
  FOR SELECT USING (organization_id = get_user_org_id());

CREATE POLICY "managers_insert_automations" ON automations
  FOR INSERT WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_role() IN ('admin', 'manager')
  );

CREATE POLICY "managers_update_automations" ON automations
  FOR UPDATE USING (organization_id = get_user_org_id())
  WITH CHECK (get_user_role() IN ('admin', 'manager'));

CREATE POLICY "admins_delete_automations" ON automations
  FOR DELETE USING (
    organization_id = get_user_org_id()
    AND get_user_role() IN ('admin', 'manager')
  );

-- =====================================================
-- AUTOMATION EXECUTION LOGS (somente leitura para usuários)
-- =====================================================
CREATE POLICY "managers_select_exec_logs" ON automation_execution_logs
  FOR SELECT USING (
    automation_id IN (
      SELECT id FROM automations WHERE organization_id = get_user_org_id()
    )
    AND get_user_role() IN ('admin', 'manager')
  );

-- =====================================================
-- NOTIFICATIONS
-- =====================================================
CREATE POLICY "users_select_own_notifications" ON notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "users_update_own_notifications" ON notifications
  FOR UPDATE USING (user_id = auth.uid());

-- =====================================================
-- PENDING INVITES
-- =====================================================
CREATE POLICY "admins_select_invites" ON pending_invites
  FOR SELECT USING (
    organization_id = get_user_org_id()
    AND get_user_role() IN ('admin', 'manager')
  );

CREATE POLICY "admins_insert_invites" ON pending_invites
  FOR INSERT WITH CHECK (
    organization_id = get_user_org_id()
    AND get_user_role() IN ('admin', 'manager')
  );

CREATE POLICY "admins_delete_invites" ON pending_invites
  FOR DELETE USING (
    organization_id = get_user_org_id()
    AND get_user_role() = 'admin'
  );
