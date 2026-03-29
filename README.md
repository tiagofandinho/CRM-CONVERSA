# LegalFlow - Plataforma de Automação Legal

Plataforma web de automação de atendimento e marketing para escritórios de advocacia que centraliza múltiplos canais de comunicação, atribui origem de leads e permite criar bots de atendimento via editor visual de fluxograma.

## Visão Geral

LegalFlow é uma solução completa que unifica:
- Atendimento omnicanal (Instagram, Google Business Profile, WhatsApp, Email)
- Identificação automática de clientes existentes
- Atribuição de campanhas publicitárias (Meta Ads, Google Ads)
- Criação de fluxos de automação sem código
- API pública para integrações

## Status do Projeto: Fase 3 Completa ✅

A Fase 3 foi completada com sucesso! LegalFlow agora é uma plataforma enterprise com IA, white-label e marketplace.

### Recursos Implementados (Fase 1 + 2 + 3)

**Core (Fase 1):**
- ✅ Autenticação segura com Supabase
- ✅ Dashboard com KPIs em tempo real
- ✅ Inbox unificada para múltiplos canais
- ✅ Gestão de contatos com detecção de duplicatas
- ✅ Flow Builder visual para automações
- ✅ Sistema de atribuição de campanhas
- ✅ Row Level Security (RLS) completo
- ✅ Logs de auditoria
- ✅ Interface responsiva e moderna

**Novos (Fase 2):**
- ✅ **Notificações em Tempo Real** via Supabase Realtime
- ✅ **Automação & Regras** com gatilhos e ações configuráveis
- ✅ **Relatórios Avançados** com 6 templates e agendamento
- ✅ **Integrações** com 9 ferramentas populares
- ✅ **Gestão de Equipe** com 4 papéis e permissões
- ✅ **API & Webhooks** documentados e gerenciáveis
- ✅ **Configurações** completas da organização

**Novos (Fase 3):**
- ✅ **Simulador de Fluxos** interativo com execução passo a passo
- ✅ **Marketplace de Templates** com 8+ fluxos prontos
- ✅ **White Label Completo** para personalização total da marca
- ✅ **Assistente IA** integrado com sugestões de respostas inteligentes

## Stack Tecnológica

- **Frontend:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **Icons:** Lucide React
- **Real-time:** Supabase Realtime (preparado)

## Começando

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Conta Supabase (já configurada)

### Instalação

```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev

# Build para produção
npm run build
```

### Configuração

As variáveis de ambiente já estão configuradas em `.env`:
- `VITE_SUPABASE_URL` - URL do projeto Supabase
- `VITE_SUPABASE_ANON_KEY` - Chave pública do Supabase

### Primeiro Acesso

1. Acesse a aplicação em desenvolvimento (geralmente `http://localhost:5173`)
2. Clique em "Criar conta"
3. Preencha seus dados (nome, email, senha)
4. Faça login com suas credenciais

### Populando com Dados de Exemplo

Para testar todas as funcionalidades, execute o script SQL em `seed-example-data.sql` no SQL Editor do Supabase:

1. Abra o Supabase Dashboard
2. Vá em SQL Editor
3. Cole o conteúdo de `seed-example-data.sql`
4. Substitua `YOUR_ORG_ID` e `YOUR_USER_ID` pelos seus IDs reais
5. Execute o script

## Estrutura do Projeto

```
src/
├── components/      # Componentes reutilizáveis
├── contexts/        # Contextos React (Auth, etc)
├── hooks/           # Custom hooks
├── lib/             # Configurações e utilidades
├── pages/           # Páginas principais da aplicação
├── types/           # Definições TypeScript
├── App.tsx          # Componente raiz
└── main.tsx         # Entry point
```

## Módulos Principais

### 1. Dashboard
Visão geral com KPIs, conversas recentes e performance de campanhas.

### 2. Inbox
Gerenciamento unificado de conversas de todos os canais com atribuição de campanha.

### 3. Contatos
CRM leve com detecção de clientes existentes e histórico de interações.

### 4. Flow Builder
Editor visual para criar automações de atendimento sem código.

### 5. Campanhas
Rastreamento de leads por origem com métricas de performance e ROI.

### 6. Automação & Regras (Novo)
Configure regras automáticas com gatilhos e ações personalizadas.

### 7. Relatórios (Novo)
Templates prontos, agendamento automático e exportação de dados.

### 8. Integrações (Novo)
Conecte 9+ ferramentas populares (Instagram, WhatsApp, Meta Ads, CRMs, etc).

### 9. Equipe (Novo)
Gerencie usuários, papéis e permissões granulares.

### 10. API & Webhooks (Novo)
Documentação completa, gerenciamento de keys e webhooks.

### 11. Configurações (Novo)
Personalize organização, notificações, segurança e horários.

### 12. Marketplace de Templates (Fase 3)
Acelere implementações com 8+ templates prontos e verificados.

### 13. White Label (Fase 3)
Personalize cores, logo, fontes e CSS para sua marca.

### 14. Assistente IA (Fase 3)
Sugestões inteligentes de respostas integradas no Inbox.

## Banco de Dados

O schema do banco está organizado em:
- Multi-tenancy via `organizations`
- Controle de acesso via `profiles` com roles
- Canais de comunicação (`channels`)
- Contatos e conversas unificadas
- Atribuição de campanhas
- Fluxos de automação
- Logs de auditoria imutáveis

Todas as tabelas utilizam Row Level Security (RLS) para garantir isolamento entre organizações.

## Segurança

- Autenticação via Supabase Auth
- Row Level Security em todas as tabelas
- Logs de auditoria para compliance
- Criptografia em trânsito (TLS)
- Controle de acesso baseado em roles (RBAC)

## Design System

### Cores
- **Primária:** Azul Jurídico (#155B9C) - CTAs e elementos principais
- **Secundária:** Verde (#2AA876) - Sucesso e confirmações
- **Acento:** Âmbar (#F2A900) - Alertas e atenção
- **Neutros:** Slate (50-900) - Textos e fundos

### Tipografia
- **Família:** Inter (UI) + opcionalmente Merriweather (títulos)
- **Escala:** Base 16px, H1 28-32px, H2 22-24px

### Princípios
- Contraste AA/AAA para acessibilidade
- Animações suaves e performáticas
- Design responsivo mobile-first
- Clareza e usabilidade profissional

## Roadmap

### Fase 1 (MVP) ✅ COMPLETA
- Inbox unificada básica
- Contatos com match simples
- Flow Builder mínimo
- Atribuição básica de campanhas
- API REST preparada

### Fase 2 ✅ COMPLETA
- ✅ Notificações em tempo real via Supabase Realtime
- ✅ Sistema de Automação & Regras completo
- ✅ Relatórios avançados com 6 templates
- ✅ Integrações com 9+ ferramentas
- ✅ Gestão completa de Equipe & Permissões
- ✅ API & Webhooks documentados
- ✅ Configurações da organização
- 🚧 Integração real com Instagram Graph API (próximo)
- 🚧 Integração com Google Business Profile (próximo)
- 🚧 WhatsApp Business API (próximo)
- 🚧 Meta Ads API completa (próximo)

### Fase 3 ✅ COMPLETA
- ✅ Simulador interativo de fluxos com execução passo a passo
- ✅ Marketplace com 8+ templates prontos para uso
- ✅ White-label completo (cores, logo, fontes, CSS)
- ✅ Assistente IA integrado com sugestões contextuais
- ✅ Análise de sentimento e prioridade automática
- ✅ 14 páginas completas e 7 componentes principais

### Fase 4 (Próximos Passos)
- Integração real com APIs de IA (OpenAI/Anthropic)
- A/B testing de fluxos e mensagens
- Analytics avançado com heatmaps
- Telephony/Voice integrada
- Case management jurídico
- Aplicativo mobile nativo
- Multi-canal avançado (Telegram, SMS)

## Documentação Adicional

- `SETUP.md` - Guia detalhado de configuração e uso
- `PRIMEIRO-ACESSO.md` - Troubleshooting para primeiro acesso
- `PHASE-2-SUMMARY.md` - Resumo completo da Fase 2
- `PHASE-3-SUMMARY.md` - Resumo completo da Fase 3 ⭐ NOVO
- `CHANGELOG.md` - Histórico de mudanças
- `seed-example-data.sql` - Script para popular banco com dados de exemplo

## Contribuindo

Este é um projeto em desenvolvimento ativo. Para contribuir:

1. Mantenha o código limpo e organizado
2. Siga os padrões de TypeScript e React
3. Teste todas as mudanças
4. Documente novos recursos

## Suporte

Para dúvidas ou problemas:
1. Consulte a documentação em `SETUP.md`
2. Verifique os logs de erro no console
3. Revise as configurações do Supabase

## Licença

Projeto proprietário - Todos os direitos reservados

---

**Desenvolvido com ❤️ para escritórios de advocacia modernos**
