-- Este script popula o banco com dados de exemplo para demonstração
-- Execute-o manualmente no SQL Editor do Supabase após criar sua conta e organização

-- IMPORTANTE: Substitua 'YOUR_ORG_ID' pelo ID da sua organização
-- Você pode obter o ID da sua organização executando:
-- SELECT id FROM organizations WHERE slug = 'sua-organizacao';

-- Substitua 'YOUR_USER_ID' pelo seu ID de usuário
-- Você pode obter executando:
-- SELECT id FROM auth.users WHERE email = 'seu@email.com';

-- ==============================================
-- PASSO 1: Crie sua organização (se ainda não tiver)
-- ==============================================
-- Descomente e execute se ainda não tiver uma organização:

-- INSERT INTO organizations (name, slug, settings)
-- VALUES ('Escritório Exemplo', 'escritorio-exemplo', '{}')
-- RETURNING id;

-- ==============================================
-- PASSO 2: Associe seu usuário à organização
-- ==============================================
-- Descomente e execute (substitua os IDs):

-- UPDATE profiles
-- SET organization_id = 'YOUR_ORG_ID',
--     role = 'admin'
-- WHERE id = 'YOUR_USER_ID';

-- ==============================================
-- DADOS DE EXEMPLO (Substitua YOUR_ORG_ID)
-- ==============================================

-- Canais
INSERT INTO channels (organization_id, type, name, status)
VALUES
  ('YOUR_ORG_ID', 'instagram', 'Instagram - Escritório Exemplo', 'active'),
  ('YOUR_ORG_ID', 'google_business', 'Google Business Profile', 'active'),
  ('YOUR_ORG_ID', 'email', 'Email Contato', 'active');

-- Campanhas
INSERT INTO campaigns (organization_id, platform, external_id, name, adset_name, ad_name, status, metadata)
VALUES
  ('YOUR_ORG_ID', 'meta_ads', 'camp_001', 'Direito Trabalhista - Q4 2024', 'Rescisão', 'Ad Rescisão 01', 'active',
   '{"impressions": 12500, "clicks": 280, "spend": 245.50}'),
  ('YOUR_ORG_ID', 'meta_ads', 'camp_002', 'Direito da Família', 'Divórcio', 'Ad Divórcio 01', 'active',
   '{"impressions": 8900, "clicks": 180, "spend": 180.00}'),
  ('YOUR_ORG_ID', 'google_ads', 'camp_003', 'Direito Civil - Geral', 'Geral', 'Ad Civil 01', 'active',
   '{"impressions": 6500, "clicks": 150, "spend": 150.00}');

-- Contatos
INSERT INTO contacts (organization_id, full_name, phone, email, is_existing_client, tags, metadata)
VALUES
  ('YOUR_ORG_ID', 'Maria Silva', '11999991111', 'maria.silva@email.com', true,
   ARRAY['trabalhista', 'vip'], '{"cpf": "123.456.789-00"}'),
  ('YOUR_ORG_ID', 'João Santos', '11999992222', 'joao.santos@email.com', false,
   ARRAY['consulta'], '{}'),
  ('YOUR_ORG_ID', 'Ana Costa', '11999993333', 'ana.costa@email.com', true,
   ARRAY['família', 'resolvido'], '{"cpf": "987.654.321-00"}'),
  ('YOUR_ORG_ID', 'Pedro Oliveira', '11999994444', 'pedro.oliveira@email.com', false,
   ARRAY['novo', 'cível'], '{}'),
  ('YOUR_ORG_ID', 'Juliana Souza', '11999995555', 'juliana.souza@email.com', false,
   ARRAY['trabalhista'], '{}');

-- Conversas (use os IDs dos contatos e canais criados acima)
WITH
  contact_ids AS (SELECT id FROM contacts WHERE organization_id = 'YOUR_ORG_ID' LIMIT 5),
  channel_ids AS (SELECT id FROM channels WHERE organization_id = 'YOUR_ORG_ID' LIMIT 3),
  campaign_ids AS (SELECT id FROM campaigns WHERE organization_id = 'YOUR_ORG_ID' LIMIT 3)
INSERT INTO conversations (
  organization_id,
  contact_id,
  channel_id,
  status,
  priority,
  campaign_id,
  utm_source,
  utm_medium,
  utm_campaign,
  tags,
  last_message_at
)
SELECT
  'YOUR_ORG_ID',
  (SELECT id FROM contact_ids OFFSET 0 LIMIT 1),
  (SELECT id FROM channel_ids OFFSET 0 LIMIT 1),
  'open',
  'high',
  (SELECT id FROM campaign_ids OFFSET 0 LIMIT 1),
  'instagram',
  'social',
  'trabalhista_q4',
  ARRAY['novo', 'trabalhista'],
  now() - interval '2 minutes'
UNION ALL
SELECT
  'YOUR_ORG_ID',
  (SELECT id FROM contact_ids OFFSET 1 LIMIT 1),
  (SELECT id FROM channel_ids OFFSET 2 LIMIT 1),
  'in_progress',
  'normal',
  (SELECT id FROM campaign_ids OFFSET 1 LIMIT 1),
  'google',
  'email',
  'familia_divorcio',
  ARRAY['consulta'],
  now() - interval '15 minutes'
UNION ALL
SELECT
  'YOUR_ORG_ID',
  (SELECT id FROM contact_ids OFFSET 2 LIMIT 1),
  (SELECT id FROM channel_ids OFFSET 0 LIMIT 1),
  'resolved',
  'low',
  (SELECT id FROM campaign_ids OFFSET 1 LIMIT 1),
  'instagram',
  'social',
  'familia_divorcio',
  ARRAY['resolvido'],
  now() - interval '32 minutes';

-- Mensagens (use os IDs das conversas criadas acima)
WITH conversation_ids AS (
  SELECT id FROM conversations WHERE organization_id = 'YOUR_ORG_ID' LIMIT 3
)
INSERT INTO messages (conversation_id, sender_type, content, created_at)
SELECT
  (SELECT id FROM conversation_ids OFFSET 0 LIMIT 1),
  'contact',
  'Bom dia! Preciso de informações sobre rescisão trabalhista.',
  now() - interval '10 minutes'
UNION ALL
SELECT
  (SELECT id FROM conversation_ids OFFSET 0 LIMIT 1),
  'user',
  'Bom dia! Claro, posso ajudar. Pode me contar mais detalhes sobre sua situação?',
  now() - interval '8 minutes'
UNION ALL
SELECT
  (SELECT id FROM conversation_ids OFFSET 0 LIMIT 1),
  'contact',
  'Fui demitida sem justa causa após 3 anos na empresa. Quais são meus direitos?',
  now() - interval '7 minutes'
UNION ALL
SELECT
  (SELECT id FROM conversation_ids OFFSET 0 LIMIT 1),
  'user',
  'Você tem direito a: aviso prévio, saldo de salário, férias proporcionais + 1/3, 13º proporcional, FGTS + 40% de multa, e seguro-desemprego.',
  now() - interval '5 minutes';

-- Fluxo de exemplo
INSERT INTO flows (organization_id, name, description, trigger_type, is_active, created_by)
VALUES
  ('YOUR_ORG_ID', 'Atendimento Inicial', 'Fluxo de boas-vindas e qualificação de leads', 'auto', true, 'YOUR_USER_ID');

-- Nós do fluxo
WITH flow_id AS (
  SELECT id FROM flows WHERE organization_id = 'YOUR_ORG_ID' AND name = 'Atendimento Inicial'
)
INSERT INTO flow_nodes (flow_id, type, position_x, position_y, config, connections)
SELECT
  (SELECT id FROM flow_id),
  'message',
  100,
  100,
  '{"message": "Olá! Bem-vindo ao nosso escritório. Como podemos ajudar?"}'::jsonb,
  '["node2"]'::jsonb
UNION ALL
SELECT
  (SELECT id FROM flow_id),
  'condition',
  100,
  250,
  '{"condition": "is_existing_client == true"}'::jsonb,
  '["node3", "node4"]'::jsonb
UNION ALL
SELECT
  (SELECT id FROM flow_id),
  'message',
  50,
  400,
  '{"message": "Identificamos que você já é nosso cliente. Vou transferir para seu advogado responsável."}'::jsonb,
  '["node5"]'::jsonb
UNION ALL
SELECT
  (SELECT id FROM flow_id),
  'message',
  250,
  400,
  '{"message": "Seja bem-vindo! Vou coletar algumas informações para melhor atendê-lo."}'::jsonb,
  '["node5"]'::jsonb
UNION ALL
SELECT
  (SELECT id FROM flow_id),
  'transfer',
  150,
  550,
  '{"transfer_to": "human"}'::jsonb,
  '[]'::jsonb;

-- Log de auditoria de exemplo
INSERT INTO audit_logs (organization_id, user_id, action, resource_type, resource_id, changes)
VALUES
  ('YOUR_ORG_ID', 'YOUR_USER_ID', 'create', 'flow',
   (SELECT id FROM flows WHERE organization_id = 'YOUR_ORG_ID' LIMIT 1),
   '{"name": "Atendimento Inicial", "status": "created"}'::jsonb);

-- ==============================================
-- DICAS DE USO
-- ==============================================

-- Para ver suas conversas:
-- SELECT * FROM conversations WHERE organization_id = 'YOUR_ORG_ID';

-- Para ver seus contatos:
-- SELECT * FROM contacts WHERE organization_id = 'YOUR_ORG_ID';

-- Para ver suas campanhas:
-- SELECT * FROM campaigns WHERE organization_id = 'YOUR_ORG_ID';

-- Para ver seus fluxos:
-- SELECT * FROM flows WHERE organization_id = 'YOUR_ORG_ID';
