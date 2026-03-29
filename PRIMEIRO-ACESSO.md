# Guia de Primeiro Acesso

## O erro "invalid login credentials"

Este erro aparece quando você tenta fazer login com uma conta que ainda não existe. Para usar a plataforma, você precisa primeiro **criar uma conta**.

## Como Criar Sua Primeira Conta

### Passo 1: Acesse a Página de Cadastro

Na tela de login, clique no link "Criar conta" ou acesse diretamente: `http://localhost:5173/#/signup`

### Passo 2: Preencha os Dados

- **Nome completo:** Seu nome (ex: João Silva)
- **Email:** Um email válido (ex: joao@email.com)
- **Senha:** Mínimo de 6 caracteres

### Passo 3: Crie a Conta

Clique em "Criar conta". Se tudo der certo, você verá uma mensagem de sucesso.

### Passo 4: Faça Login

Agora você pode fazer login com o email e senha que acabou de criar.

## Após Criar Sua Conta

### Associar a uma Organização

Atualmente, você precisará criar uma organização manualmente no banco de dados. Siga estes passos:

1. Acesse o Supabase Dashboard
2. Vá em SQL Editor
3. Execute este comando (substitua os valores):

```sql
-- 1. Criar uma organização
INSERT INTO organizations (name, slug, settings)
VALUES ('Meu Escritório', 'meu-escritorio', '{}')
RETURNING id;

-- 2. Copie o ID retornado acima e use no próximo comando
-- Obtenha também seu user ID executando:
SELECT id, email FROM auth.users WHERE email = 'seu@email.com';

-- 3. Associe seu usuário à organização (substitua os IDs)
UPDATE profiles
SET organization_id = 'COLE_O_ID_DA_ORGANIZACAO_AQUI',
    role = 'admin'
WHERE id = 'COLE_SEU_USER_ID_AQUI';
```

### Popular com Dados de Exemplo (Opcional)

Depois de associar sua conta a uma organização, você pode popular o banco com dados de exemplo usando o arquivo `seed-example-data.sql`.

## Troubleshooting

### Erro: "Email já existe"
Se você tentar criar uma conta com um email que já existe, você receberá este erro. Neste caso, use a tela de login com este email.

### Erro: "Senha muito curta"
A senha precisa ter pelo menos 6 caracteres.

### Não consigo ver nenhum dado
Você precisa:
1. Ter criado sua conta
2. Ter associado seu usuário a uma organização
3. Opcionalmente, ter executado o script de seed com dados de exemplo

## Próximos Passos

Após fazer login com sucesso:
- Explore o Dashboard
- Navegue pelas diferentes seções (Inbox, Contatos, Fluxos, Campanhas)
- Configure seus canais de comunicação
- Crie seus primeiros fluxos de automação

## Suporte

Se você continuar tendo problemas:
1. Verifique o console do navegador (F12) para erros
2. Consulte os logs do Supabase Dashboard
3. Revise o arquivo SETUP.md para mais informações
