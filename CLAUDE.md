# Conversa CRM — instruções para o Claude

## Stack

Vite + React + TypeScript + Tailwind + Supabase (Auth, Database, Edge Functions)

## Leia antes de implementar

@ARCHITECTURE.md
@DESIGN_SYSTEM.md

## Regras rápidas

- Mutações passam por `intentClient` — nunca chamar `.insert/.update/.delete` direto em componentes
- Respostas de mutação usam `ApiResult<T>` — checar `.ok` antes de usar `.data`
- Variáveis de ambiente via `publicEnv` — nunca `import.meta.env.VITE_*` espalhado
- Espaçamentos em múltiplos de 8 — usar classes Tailwind padrão, sem valores arbitrários
- Cor primária: `#155B9C` — não usar outras tonalidades de azul sem motivo
- Novos componentes de UI vão em `src/components/ui/`
- Páginas públicas (auth) usam `AuthLayout` + `AuthField`
