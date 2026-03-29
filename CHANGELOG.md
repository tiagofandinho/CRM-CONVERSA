# Changelog - LegalFlow

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

## [3.0.0] - Fase 3 - 2025-12-10

### Adicionado

#### Simulador de Fluxos Interativo
- Modal em tela cheia para simulação passo a passo
- Configuração de dados de teste (nome, email, telefone, status cliente)
- Controles de reprodução (play/pause/reset)
- Ajuste de velocidade (0.5x a 3x)
- Barra de progresso com percentual
- Log de execução detalhado com timestamps
- Indicadores de sucesso/erro por nó
- Mensagens contextualizadas por tipo de ação
- Preview de fluxo antes de ativar em produção

#### Marketplace de Templates
- Catálogo com 8+ templates prontos para uso
- Categorização por área (Atendimento, Vendas, Suporte, Marketing, Qualificação)
- Sistema de busca e filtros
- Cards detalhados com:
  - Avaliação (rating de estrelas)
  - Número de downloads
  - Quantidade de nós
  - Tempo de setup estimado
  - Preview do fluxo
  - Tags descritivas
- Seção de templates em destaque
- Sistema de instalação com um clique
- Estatísticas do marketplace
- Banner promocional com benefícios

#### Sistema White Label Completo
- Personalização de cores (primária, secundária, destaque)
- 6 temas prontos para aplicar
- Seletor de cor visual + input HEX
- Upload de logo e favicon
- Seleção de fonte tipográfica (6 opções)
- Editor de CSS personalizado
- Preview ao vivo das alterações
- Controles de salvar/resetar
- Aplicação em tempo real
- Interface intuitiva sem necessidade de código

#### Assistente IA Integrado
- Análise automática de conversa:
  - Detecção de sentimento (positivo, neutro, negativo, urgente)
  - Classificação de prioridade (baixa, média, alta)
  - Categorização automática
  - Ações sugeridas contextualizadas
- Sugestões de respostas:
  - 4 sugestões por contexto
  - Filtros por tom de voz (profissional, amigável, formal, empático)
  - Score de confiança por sugestão
  - Botão "Usar Resposta" com um clique
  - Sistema de feedback (útil/não útil)
- Integração no Inbox:
  - Painel lateral togável
  - Botão "IA" no header
  - Contexto da conversa passado automaticamente
  - Sugestão copiada direto para campo de mensagem
- Design moderno com gradiente violeta
- Indicadores visuais por tipo de sentimento

### Melhorado

#### Interface do Usuário
- 3 novas páginas (Templates, White Label, IA no Inbox)
- Design premium com gradientes modernos
- Animações suaves e performáticas
- Estados de loading bem definidos
- Feedback visual consistente
- Tooltips e dicas contextuais

#### Navegação
- 14 páginas completas (de 11 na Fase 2)
- Menu atualizado com Templates e White Label
- Ícones significativos (Package, Palette, Sparkles)
- Fluxo de navegação otimizado

#### Performance
- Bundle otimizado: 427KB JS (111KB gzipped)
- 29.92KB CSS (5.60KB gzipped)
- Tempo de build: ~7.5s
- Código tree-shakeable
- Zero erros de build

### Técnico

#### Novos Componentes
- `FlowSimulator.tsx` - Simulador interativo de fluxos
- `AIAssistant.tsx` - Assistente IA com sugestões

#### Novas Páginas
- `TemplateMarketplace.tsx` - Marketplace de templates
- `WhiteLabel.tsx` - Personalização white-label

#### Integrações
- AIAssistant integrado em Inbox.tsx
- FlowSimulator integrado em FlowBuilder.tsx
- Rotas adicionadas no App.tsx
- Menu atualizado no Sidebar.tsx

#### Estrutura
- 14 páginas funcionais
- 7 componentes principais
- Componentização avançada
- Props tipadas com interfaces
- Estados gerenciados com hooks

---

## [2.0.0] - Fase 2 - 2024-12-10

### Adicionado

#### Sistema de Notificações em Tempo Real
- Notificações em tempo real via Supabase Realtime
- Dropdown de notificações no topbar
- Contador de notificações não lidas
- Marcar como lida/remover notificações
- Integração com Browser Notification API
- Monitoramento de mudanças no banco de dados

#### Automação & Regras
- Página completa de gerenciamento de regras
- Três tipos de gatilhos (tempo, evento, condição)
- Múltiplas ações configuráveis
- Ativação/desativação de regras
- Estatísticas de execução
- Interface para criação de novas regras
- Templates de regras pré-configuradas

#### Relatórios Avançados
- 6 templates de relatórios prontos
- Sistema de agendamento de relatórios
- Relatórios recentes com histórico
- Exportação preparada (CSV/PDF)
- Interface para relatórios personalizados
- Categorização por tipo (Atendimento, Marketing, CRM, Automação)

#### Integrações
- Catálogo com 9 integrações disponíveis
- Status visual de cada integração (ativo, erro, sincronizando)
- Filtros por categoria
- Última sincronização por integração
- Gerenciamento de conexão/desconexão
- Suporte a integrações customizadas via API

#### Gestão de Equipe & Permissões
- Lista completa de membros da equipe
- 4 papéis pré-definidos (Admin, Advogado, Atendente, Desenvolvedor)
- Status online/offline em tempo real
- Estatísticas por membro
- Permissões detalhadas por papel
- Interface para convite de membros
- Logs de auditoria e SSO

#### API & Webhooks
- Documentação de 7 endpoints principais
- Gerenciamento de API Keys (produção/desenvolvimento)
- Copiar keys para clipboard
- Gerenciamento de Webhooks
- Eventos subscritos
- Status e logs de webhooks
- Exemplos de código
- Link para documentação completa

#### Configurações
- Informações da organização
- Preferências de notificação (5 tipos)
- Configurações de segurança (2FA, SSO)
- Horário de atendimento por dia da semana
- Interface para aparência e regional

### Melhorado

#### Interface do Usuário
- Topbar agora com notificações funcionais
- Contador dinâmico de notificações não lidas
- Dropdown interativo com animações
- Design consistente em todas as páginas
- Feedback visual aprimorado

#### Navegação
- Todas as 11 páginas agora completamente funcionais
- Removidos placeholders "Coming Soon"
- Roteamento otimizado
- Carregamento mais rápido

#### Performance
- Bundle otimizado (102KB gzipped)
- Código modular e tree-shakeable
- Imports organizados
- Tempo de build reduzido

### Técnico

#### Contextos
- `NotificationContext` para gerenciamento de notificações
- Integração com Supabase Realtime
- Provider no App.tsx

#### Novos Componentes
- `Automation.tsx` - Gerenciamento de regras
- `Reports.tsx` - Relatórios avançados
- `Integrations.tsx` - Catálogo de integrações
- `Team.tsx` - Gestão de equipe
- `ApiDocs.tsx` - Documentação da API
- `Settings.tsx` - Configurações gerais

#### Estrutura
- Organização clara de páginas
- Separação de responsabilidades
- Código TypeScript tipado
- Componentes reutilizáveis

---

## [1.0.0] - Fase 1 (MVP) - 2024-12-10

### Adicionado

#### Base de Dados
- Schema completo com 12 tabelas
- Row Level Security em todas as tabelas
- Multi-tenancy via organizations
- Logs de auditoria imutáveis
- Indexes otimizados

#### Autenticação
- Sistema de login/signup com Supabase
- Gerenciamento de sessões
- Controle de acesso baseado em roles
- Proteção de rotas
- AuthContext

#### Dashboard
- KPIs em tempo real
- Conversas recentes
- Performance de campanhas
- Gráfico de volume de atendimentos

#### Inbox
- Lista de conversas unificada
- Indicadores de canal
- Atribuição de campanhas
- Interface de chat
- Tags e priorização

#### Contatos (CRM)
- Lista com busca
- Detecção de clientes existentes
- Score de match
- Histórico de interações
- Tags e categorização

#### Flow Builder
- Canvas visual interativo
- 6 tipos de nós
- Conexões visuais
- Painel de propriedades
- Modo de teste
- Minimapa

#### Campanhas & Atribuição
- KPIs de performance
- Visualização por campanha e adset
- Tabela de leads com atribuição
- Suporte para UTM e fbclid
- Métricas de ROI

#### Componentes
- Sidebar de navegação
- Topbar com busca
- MainLayout responsivo
- ComingSoon placeholder

#### Documentação
- README completo
- SETUP detalhado
- PRIMEIRO-ACESSO para troubleshooting
- Script de seed com dados de exemplo

---

## Formato

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

### Tipos de Mudanças
- **Adicionado** para novas funcionalidades
- **Alterado** para mudanças em funcionalidades existentes
- **Descontinuado** para funcionalidades que serão removidas
- **Removido** para funcionalidades removidas
- **Corrigido** para correções de bugs
- **Segurança** para vulnerabilidades
