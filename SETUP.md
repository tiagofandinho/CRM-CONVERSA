# LegalFlow - Plataforma de Automação Legal

## Bem-vindo à Fase 1 (MVP)

Esta é a implementação da Fase 1 da plataforma de automação de atendimento e marketing para escritórios de advocacia.

## Recursos Implementados

### Autenticação e Segurança
- Sistema de autenticação com Supabase (email/password)
- Row Level Security (RLS) em todas as tabelas
- Logs de auditoria
- Controle de acesso baseado em roles (admin, lawyer, attendant, developer)

### Módulos Principais

#### 1. Dashboard
- KPIs em tempo real (conversas, leads, tempo de resposta, SLA)
- Visualização de conversas recentes
- Leads por campanha com investimento e custo por lead
- Gráfico de volume de atendimentos

#### 2. Inbox (Conversas)
- Visualização unificada de conversas de múltiplos canais
- Suporte para Instagram, Google Business Profile, WhatsApp, Email
- Atribuição de campanhas (Meta Ads)
- Tags e priorização
- Interface de chat em tempo real
- Detecção de clientes existentes

#### 3. Contatos (CRM)
- Gestão de contatos e leads
- Match automático por telefone, email e CPF/CNPJ
- Visualização de score de confiança
- Histórico de conversas por contato
- Tags e categorização

#### 4. Flow Builder
- Editor visual de fluxos de automação
- Nós disponíveis: Mensagem, Condição, Transferir, Aguardar, API Call, Fim
- Canvas interativo com conexões visuais
- Painel de propriedades
- Modo de teste/simulação

#### 5. Campanhas & Atribuição
- Rastreamento de leads por campanha (Meta Ads, Google Ads)
- KPIs por campanha (leads, investimento, CPL, conversões)
- Visualização de Ad Sets
- Atribuição via UTM e fbclid
- Histórico de leads com origem

### Estrutura do Banco de Dados

O banco está organizado em:
- `organizations` - Multi-tenancy (escritórios)
- `profiles` - Perfis de usuários
- `channels` - Canais de comunicação conectados
- `contacts` - Base de contatos/leads
- `conversations` - Conversas unificadas
- `messages` - Mensagens individuais
- `campaigns` - Campanhas publicitárias
- `flows` - Fluxos de automação
- `flow_nodes` - Nós dos fluxos
- `flow_executions` - Histórico de execuções
- `audit_logs` - Logs de auditoria
- `webhooks` - Configuração de webhooks

## Como Começar

### 1. Criar uma Conta

Acesse a aplicação e clique em "Criar conta". Você precisará:
- Nome completo
- Email
- Senha (mínimo 6 caracteres)

### 2. Primeiro Acesso

Após criar sua conta, você será automaticamente autenticado. No primeiro acesso:

1. Você precisará associar sua conta a uma organização
2. Como é o primeiro usuário, você será automaticamente admin

### 3. Configurar Organização (Próximos Passos)

Para usar o sistema completamente, você precisará:
1. Conectar canais (Instagram, Google Business Profile)
2. Configurar integrações com Meta Ads
3. Criar seus primeiros fluxos de automação
4. Adicionar membros da equipe

## Dados de Exemplo

Para testar a plataforma, você pode inserir dados de exemplo manualmente ou aguardar a implementação de integrações reais.

## Estrutura de Pastas

```
src/
├── components/          # Componentes reutilizáveis
│   ├── MainLayout.tsx   # Layout principal
│   ├── Sidebar.tsx      # Barra lateral de navegação
│   └── Topbar.tsx       # Barra superior
├── contexts/            # Contextos React
│   └── AuthContext.tsx  # Contexto de autenticação
├── hooks/               # Custom hooks
│   └── useLocation.ts   # Hook de navegação
├── lib/                 # Bibliotecas e configurações
│   └── supabase.ts      # Cliente Supabase
├── pages/               # Páginas da aplicação
│   ├── Login.tsx        # Página de login
│   ├── Signup.tsx       # Página de cadastro
│   ├── Dashboard.tsx    # Dashboard principal
│   ├── Inbox.tsx        # Inbox de conversas
│   ├── Contacts.tsx     # Gestão de contatos
│   ├── FlowBuilder.tsx  # Editor de fluxos
│   └── Campaigns.tsx    # Campanhas e atribuição
├── types/               # Definições de tipos TypeScript
│   └── database.ts      # Tipos do banco de dados
├── App.tsx              # Componente principal
└── main.tsx             # Entry point
```

## Tecnologias Utilizadas

- **Frontend:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS
- **Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth
- **Icons:** Lucide React
- **Real-time:** Supabase Realtime (preparado para uso)

## Próximos Passos (Fase 2)

- Integração real com Instagram Graph API
- Integração com Google Business Profile Messaging
- Integração com WhatsApp Business API
- Integração completa com Meta Ads API
- Sistema de notificações em tempo real via WebSocket
- Regras de automação avançadas
- Relatórios exportáveis
- Sincronização com CRMs externos

## Suporte e Documentação

Para mais informações sobre a arquitetura e planejamento completo, consulte a especificação original do produto.

## Segurança

- Todas as tabelas utilizam Row Level Security (RLS)
- Dados sensíveis são protegidos
- Logs de auditoria rastreiam todas as ações
- Autenticação segura via Supabase

## Design

O design segue princípios de:
- Clareza e usabilidade para profissionais jurídicos
- Paleta sóbria e profissional (azul jurídico #155B9C, verde #2AA876)
- Animações suaves e não intrusivas
- Responsividade em todos os dispositivos
- Acessibilidade (contraste AA/AAA)
