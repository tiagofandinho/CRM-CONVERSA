# Design System — Conversa CRM

## Grid de 8 Pontos

Todos os espaçamentos, alturas de controles e larguras estruturais usam múltiplos de 8px. Use as classes Tailwind correspondentes:

| px   | Tailwind | Uso típico                          |
|-----:|----------|-------------------------------------|
|  4px | `p-1`    | Microajustes ópticos                |
|  8px | `p-2`    | Gaps compactos, chips               |
| 16px | `p-4`    | Padding padrão de cards             |
| 24px | `p-6`    | Padding de página, gaps de layout   |
| 32px | `p-8`    | Separação entre blocos              |
| 40px | `p-10`   | Altura padrão de controles          |
| 48px | `p-12`   | Avatares grandes, blocos de ação    |
| 64px | `p-16`   | Áreas amplas                        |

Evite valores arbitrários como `p-[14px]`, `mt-[22px]`, `h-[38px]`.  
`1px` é permitido para bordas. Tipografia não precisa seguir o grid, mas `line-height` e containers devem preservar o ritmo.

## Cores Principais

| Token          | Valor     | Uso                                  |
|----------------|-----------|--------------------------------------|
| Primary        | `#155B9C` | Botões, links, ícones ativos         |
| Primary hover  | `#124a7f` | Estado hover do primary              |
| Accent         | `#2AA876` | Gradiente de brand, sucesso          |
| Slate base     | Tailwind `slate-*` | Textos, bordas, fundos neutros |

Gradiente de brand: `from-[#155B9C] to-[#2AA876]`

## Componentes UI (`src/components/ui/`)

| Componente    | Props principais                        | Uso                              |
|---------------|-----------------------------------------|----------------------------------|
| `Avatar`      | `name`, `large?`                        | Iniciais do usuário/contato      |
| `StatusPill`  | `label`, `tone: success\|warning\|muted` | Status de conversa/deal          |
| `ChannelBadge`| `channel: Channel`                      | Identificação do canal           |
| `PageHeader`  | `eyebrow`, `title`, `description?`      | Cabeçalho de página              |
| `SectionTitle`| `icon`, `title`, `action?`, `onAction?` | Título de seção em drawers/cards |
| `AuditLine`   | `label`, `value`                        | Pares label/valor em detalhes    |

## Canais (`src/utils/channels.ts`)

Tipo `Channel` e mapa `CHANNEL_CLASSES` com classes Tailwind por canal. Sempre importe dali — não use strings de cor soltas para canais.

## Componentes de Auth (`src/components/auth/`)

- `AuthLayout` — shell de duas colunas para todas as páginas públicas. Props: `brandTitle`, `brandDescription`, `brandHighlights?`.
- `AuthField` — `<label>` + `<input>` com estilo padrão. Props: `label`, `id`, `labelAction?`, mais todos os atributos nativos de `<input>`.

## Bordas e Raios

- Cards: `rounded-lg` (8px)
- Botões: `rounded-lg`
- Inputs: `rounded-lg`
- Avatares: `rounded-full`
- Ícones em destaque (ex: logo auth): `rounded-xl`

## Tipografia

- Títulos de página: `text-2xl font-bold text-slate-900`
- Subtítulos de seção: `text-sm font-semibold text-slate-700`
- Corpo: `text-sm text-slate-600`
- Labels de form: `text-sm font-medium text-slate-700`
- Texto auxiliar: `text-xs text-slate-400`
