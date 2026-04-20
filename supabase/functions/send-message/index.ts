import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'Não autorizado.' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  try {
    // Cliente com JWT do usuário (respeita RLS)
    const userClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    )

    // Cliente com service role (para operações sem RLS)
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const { data: { user } } = await userClient.auth.getUser()
    if (!user) {
      return new Response(JSON.stringify({ error: 'Sessão inválida.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { conversationId, text, attachmentUrls, isInternalNote, templateId } = await req.json()

    if (!conversationId || (!text && !attachmentUrls?.length)) {
      return new Response(JSON.stringify({ error: 'conversationId e texto são obrigatórios.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Buscar conversa + canal (RLS garante que o usuário só vê conversas da sua organização)
    const { data: conversation, error: convError } = await userClient
      .from('conversations')
      .select('*, channels(*)')
      .eq('id', conversationId)
      .single()

    if (convError || !conversation) {
      return new Response(JSON.stringify({ error: 'Conversa não encontrada.' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Buscar perfil do agente
    const { data: profile } = await userClient
      .from('profiles')
      .select('id, full_name')
      .eq('id', user.id)
      .single()

    let channelMessageId: string | null = null

    // Só envia para o canal externo se não for nota interna
    if (!isInternalNote) {
      channelMessageId = await routeToChannel(
        conversation,
        text,
        attachmentUrls,
        templateId
      )
    }

    // Inserir mensagem no banco
    const { data: message, error: msgError } = await adminClient
      .from('messages')
      .insert({
        conversation_id: conversationId,
        organization_id: conversation.organization_id,
        sender_type: 'agent',
        sender_id: profile?.id ?? user.id,
        content: text ?? '',
        content_type: templateId ? 'template' : 'text',
        attachments: attachmentUrls?.map((url: string) => ({ url })) ?? [],
        is_internal_note: isInternalNote ?? false,
        channel_message_id: channelMessageId,
      })
      .select()
      .single()

    if (msgError) throw msgError

    // Atualizar conversa
    await adminClient
      .from('conversations')
      .update({
        last_message_at: new Date().toISOString(),
        last_message_preview: text?.slice(0, 100) ?? '[anexo]',
        status: 'open',
      })
      .eq('id', conversationId)

    // Audit log
    await adminClient.from('audit_logs').insert({
      organization_id: conversation.organization_id,
      user_id: user.id,
      action: isInternalNote ? 'internal_note_created' : 'message_sent',
      entity_type: 'message',
      entity_id: message.id,
      metadata: { conversation_id: conversationId, channel_type: conversation.channel_type },
    })

    return new Response(
      JSON.stringify({ messageId: message.id }),
      { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error('Erro em send-message:', err)
    return new Response(
      JSON.stringify({ error: 'Erro ao enviar mensagem.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function routeToChannel(
  conversation: Record<string, unknown>,
  text: string,
  attachmentUrls: string[] | undefined,
  templateId: string | undefined
): Promise<string | null> {
  const channel = conversation.channels as Record<string, unknown>
  if (!channel) return null

  switch (conversation.channel_type) {
    case 'whatsapp':
      return sendWhatsApp(conversation, channel, text, templateId)
    case 'instagram':
      return sendInstagram(conversation, channel, text)
    default:
      return null
  }
}

async function sendWhatsApp(
  conversation: Record<string, unknown>,
  channel: Record<string, unknown>,
  text: string,
  templateId?: string
): Promise<string | null> {
  const token = Deno.env.get('WHATSAPP_API_TOKEN')
  const phoneNumberId = (channel.config as Record<string, string>)?.phone_number_id
  const contactPhone = (conversation as Record<string, string>).contact_phone

  if (!token || !phoneNumberId || !contactPhone) return null

  const body = templateId
    ? { messaging_product: 'whatsapp', to: contactPhone, type: 'template', template: { name: templateId, language: { code: 'pt_BR' } } }
    : { messaging_product: 'whatsapp', to: contactPhone, type: 'text', text: { body: text } }

  const res = await fetch(
    `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  )

  if (!res.ok) {
    console.error('Erro WhatsApp API:', await res.text())
    return null
  }

  const data = await res.json()
  return data.messages?.[0]?.id ?? null
}

async function sendInstagram(
  conversation: Record<string, unknown>,
  channel: Record<string, unknown>,
  text: string
): Promise<string | null> {
  const token = Deno.env.get('INSTAGRAM_ACCESS_TOKEN')
  const pageId = (channel.config as Record<string, string>)?.page_id
  const psid = (conversation as Record<string, string>).contact_psid

  if (!token || !pageId || !psid) return null

  const res = await fetch(
    `https://graph.facebook.com/v18.0/${pageId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        recipient: { id: psid },
        message: { text },
        messaging_type: 'RESPONSE',
      }),
    }
  )

  if (!res.ok) {
    console.error('Erro Instagram API:', await res.text())
    return null
  }

  const data = await res.json()
  return data.message_id ?? null
}
