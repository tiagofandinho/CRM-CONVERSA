import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { fullName, organizationName, email, password } = await req.json()

    if (!fullName || !organizationName || !email || !password) {
      return new Response(
        JSON.stringify({ error: 'Todos os campos são obrigatórios.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (password.length < 8) {
      return new Response(
        JSON.stringify({ error: 'A senha deve ter no mínimo 8 caracteres.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    // 1. Criar usuário no Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    })

    if (authError) {
      if (authError.message.includes('already registered')) {
        return new Response(
          JSON.stringify({ error: 'Este email já está cadastrado.' }),
          { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
      throw authError
    }

    const userId = authData.user.id

    // 2. Criar organização
    const slug = organizationName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .insert({
        name: organizationName,
        slug: `${slug}-${Date.now()}`,
        plan: 'starter',
        plan_status: 'trialing',
        timezone: 'America/Sao_Paulo',
        locale: 'pt-BR',
      })
      .select()
      .single()

    if (orgError) throw orgError

    // 3. Atualizar perfil do admin (trigger já criou o registro base)
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        organization_id: org.id,
        user_id: userId,
        full_name: fullName,
        role: 'admin',
        is_active: true,
      })
      .eq('id', userId)

    if (profileError) throw profileError

    // 4. Seed: pipeline padrão
    const { data: pipeline, error: pipelineError } = await supabase
      .from('pipelines')
      .insert({
        organization_id: org.id,
        name: 'Pipeline de Vendas',
        is_default: true,
      })
      .select()
      .single()

    if (pipelineError) throw pipelineError

    const stages = [
      { name: 'Novo Lead', type: 'active', color: '#6B7280', order: 1 },
      { name: 'Qualificação', type: 'active', color: '#0B5FFF', order: 2 },
      { name: 'Proposta', type: 'active', color: '#F59E0B', order: 3 },
      { name: 'Negociação', type: 'active', color: '#8B5CF6', order: 4 },
      { name: 'Fechado (Ganho)', type: 'won', color: '#12B886', order: 5 },
      { name: 'Fechado (Perdido)', type: 'lost', color: '#E53935', order: 6 },
    ]

    await supabase.from('pipeline_stages').insert(
      stages.map((s) => ({ ...s, pipeline_id: pipeline.id }))
    )

    // 5. Seed: respostas rápidas padrão
    await supabase.from('canned_responses').insert([
      {
        organization_id: org.id,
        title: 'Saudação inicial',
        shortcut: '/ola',
        body: 'Olá, {{contact.name}}! Tudo bem? Como posso te ajudar hoje? 😊',
        category: 'Saudações',
      },
      {
        organization_id: org.id,
        title: 'Aguarde um momento',
        shortcut: '/aguarde',
        body: 'Olá! Peço que aguarde um momento enquanto verifico as informações para você. 🙏',
        category: 'Geral',
      },
      {
        organization_id: org.id,
        title: 'Fora do horário',
        shortcut: '/horario',
        body: 'Olá! No momento estamos fora do horário de atendimento. Retornaremos em breve. Nosso horário é de segunda a sexta, das 9h às 18h.',
        category: 'Automático',
      },
    ])

    // 6. Audit log
    await supabase.from('audit_logs').insert({
      organization_id: org.id,
      user_id: userId,
      action: 'organization_created',
      resource_type: 'organization',
      resource_id: org.id,
      changes: { organization_name: organizationName, email },
    })

    // 7. Email de boas-vindas (via Resend, se configurado)
    const resendKey = Deno.env.get('RESEND_API_KEY')
    if (resendKey) {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Conversa CRM <noreply@conversacrm.com.br>',
          to: email,
          subject: `Bem-vindo ao Conversa CRM, ${fullName.split(' ')[0]}!`,
          html: `
            <h1>Olá, ${fullName.split(' ')[0]}! 👋</h1>
            <p>Sua conta no Conversa CRM foi criada com sucesso.</p>
            <p>Organização: <strong>${organizationName}</strong></p>
            <p>Acesse a plataforma e comece a configurar seus canais de atendimento.</p>
            <a href="${Deno.env.get('SITE_URL') ?? 'https://app.conversacrm.com.br'}">
              Acessar o Conversa CRM
            </a>
          `,
        }),
      }).catch(() => {
        // Email failure não deve quebrar o cadastro
      })
    }

    return new Response(
      JSON.stringify({ organizationId: org.id, profileId: userId }),
      { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error('Erro em create-organization:', err)
    return new Response(
      JSON.stringify({ error: 'Erro interno ao criar conta. Tente novamente.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
