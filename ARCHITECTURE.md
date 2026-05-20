# Arquitetura — Conversa CRM

## Regra Principal

O frontend captura intenções do usuário. Toda regra de negócio, permissão, integração e dado sensível vive no backend (Supabase Functions / Edge Functions).

```
Usuário → Web app → Supabase / Edge Functions → integrações / banco
```

## Fronteira Frontend / Backend

O frontend **nunca** chama diretamente:

- Integrações externas (WhatsApp, Meta, Instagram, Twilio)
- Endpoints administrativos ou service-role
- Lógica de billing, automações ou webhooks

O que é permitido no frontend:

- Chamar tabelas do Supabase via RLS (leitura/escrita de dados do próprio usuário)
- Invocar `supabase.functions.invoke(...)` para operações com regras de negócio
- Validar formato básico para melhorar a UX (não substituí validação do backend)

## Padrão de Mutações — intentClient

Todas as mutações passam por `src/lib/intentClient.ts`. Funções nomeadas como intenções do usuário:

- `createContact` / `updateContact` / `deleteContact` / `mergeContacts`
- `assignConversation` / `updateConversationStatus` / `sendConversationReply`
- `moveDeal` / `closeDeal`
- `createNote`

Nenhum componente chama `supabase.from(...).insert/update/delete` diretamente.

## Padrão de Resposta — ApiResult<T>

Todas as funções do `intentClient` retornam `ApiResult<T>` (`src/lib/apiClient.ts`):

```ts
type ApiResult<T> = { ok: true; data: T } | { ok: false; error: { message: string; code?: string } }
```

Use `ok(data)` e `fail(error)` para construir resultados. Use `trySupabase(fn)` para envolver queries Supabase.

## Variáveis de Ambiente

Centralizadas em `src/config/publicEnv.ts`. Nunca usar `import.meta.env.VITE_*` espalhado no código.

Variáveis `VITE_*` são **públicas** — nunca colocar chaves privadas, service-role keys ou secrets.

## Estrutura de Pastas

```
src/
  components/
    auth/          # AuthLayout, AuthField
    layout/        # Sidebar, Topbar, MainLayout, navigation.ts
    ui/            # Avatar, StatusPill, ChannelBadge, PageHeader, SectionTitle, AuditLine
    CRM/           # componentes do módulo CRM
    Inbox/         # componentes do módulo Atendimento
  contexts/        # AuthContext
  hooks/           # useConversations, useContacts, useLocation...
  lib/             # supabase, apiClient, intentClient, formatters, validations
  pages/
    public/        # Login, Signup, ForgotPassword, ResetPassword
  stores/          # authStore (Zustand)
  types/           # Contact, Deal, Conversation...
  utils/           # channels.ts
  config/          # publicEnv.ts
```

## Autenticação

Estado de sessão via `AuthContext` (`src/contexts/AuthContext.tsx`) e `useAuthStore` (Zustand).  
Componentes que exigem login usam `<ProtectedRoute>`.

## Permissões

O frontend pode esconder elementos para melhorar a UX, mas **não é autorização**. Toda permissão é checada no backend via RLS ou Edge Function.
