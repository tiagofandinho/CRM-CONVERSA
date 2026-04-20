import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { createHmac } from 'https://deno.land/std@0.208.0/crypto/mod.ts'

const corsHeaders = { 'Access-Control-Allow-Origin': '*' }

Deno.serve(async (req) => {
  // Verificação do webhook pelo Meta (GET)
  if (req.method === 'GET') {
    const url = new URL(req.url)
    const mode = url.searchParams.get('hub.mode')
    const token = url.searchParams.get('hub.verify_token')
    const challenge = url.searchParams.get('hub.challenge')

    if (mode === 'subscribe' && token === Deno.env.get('WHATSAPP_VERIFY_TOKEN')) {
      return new Response(challenge, { status: 200 })
    }
    return new Response('Forbidden', { status: 403 })
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const rawBody = await req.text()

  // Verificar assinatura HMAC
  const signature = req.headers.get('X-Hub-Signature-256')
  const appSecret = Deno.env.get('META_APP_SECRET')

  if (appSecret && signature) {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(appSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody))
    const expected = 'sha256=' + Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('')

    if (signature !== expected) {
      return new Response('Unauthorized', { status: 401 })
    }
  }

  // Retornar 200 imediatamente — processar de forma assíncrona
  const event = JSON.parse(rawBody)
  EdgeRuntime.waitUntil(processWebhook(event))

  return new Response('OK', { status: 200, headers: corsHeaders })
})

async function processWebhook(event: Record<string, unknown>) {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  try {
    const entries = (event.entry as Record<string, unknown>[]) ?? []

    for (const entry of entries) {
      const changes = (entry.changes as Record<string, unknown>[]) ?? []

      for (const change of changes) {
        const value = change.value as Record<string, unknown>
        if (!value) continue

        // Mensagens recebidas
        const messages = (value.messages as Record<string, unknown>[]) ?? []
        for (const msg of messages) {
          await handleInboundMessage(supabase, value, msg)
        }

        // Atualizações de status (entregue, lido)
        const statuses = (value.statuses as Record<string, unknown>[]) ?? []
        for (const status of statuses) {
          await handleStatusUpdate(supabase, status)
        }
      }
    }
  } catch (err) {
    console.error('Erro processando webhook WhatsApp:', err)
  }
}

async function handleInboundMessage(
  supabase: ReturnType<typeof createClient>,
  value: Record<string, unknown>,
  msg: Record<string, unknown>
) {
  const phone = (msg.from as string)
  const channelPhoneId = (value.metadata as Record<string, string>)?.phone_number_id
  const text = (msg.text as Record<string, string>)?.body ?? ''
  const msgId = msg.id as string

  // Evitar duplicatas
  const { data: existing } = await supabase
    .from('messages')
    .select('id')
    .eq('channel_message_id', msgId)
    .maybeSingle()
  if (existing) return

  // Buscar canal pelo phone_number_id
  const { data: channel } = await supabase
    .from('channels')
    .select('id, organization_id')
    .contains('config', { phone_number_id: channelPhoneId })
    .maybeSingle()

  if (!channel) {
    console.warn('Canal não encontrado para phone_number_id:', channelPhoneId)
    return
  }

  // Buscar ou criar contato pelo telefone
  let { data: contact } = await supabase
    .from('contacts')
    .select('id')
    .eq('organization_id', channel.organization_id)
    .eq('phone', phone)
    .maybeSingle()

  if (!contact) {
    const { data: newContact } = await supabase
      .from('contacts')
      .insert({
        organization_id: channel.organization_id,
        full_name: phone,
        phone,
        tags: [],
        custom_fields: {},
        is_deleted: false,
      })
      .select('id')
      .single()
    contact = newContact
  }

  // Buscar ou criar conversa
  let { data: conversation } = await supabase
    .from('conversations')
    .select('id')
    .eq('organization_id', channel.organization_id)
    .eq('channel_id', channel.id)
    .eq('contact_id', contact!.id)
    .eq('status', 'open')
    .maybeSingle()

  if (!conversation) {
    const { data: newConv } = await supabase
      .from('conversations')
      .insert({
        organization_id: channel.organization_id,
        channel_id: channel.id,
        channel_type: 'whatsapp',
        contact_id: contact!.id,
        status: 'open',
        tags: [],
        is_read: false,
        last_message_at: new Date().toISOString(),
        last_message_preview: text.slice(0, 100),
      })
      .select('id')
      .single()
    conversation = newConv
  }

  // Inserir mensagem
  await supabase.from('messages').insert({
    conversation_id: conversation!.id,
    organization_id: channel.organization_id,
    sender_type: 'contact',
    sender_id: contact!.id,
    content: text,
    content_type: 'text',
    attachments: [],
    is_internal_note: false,
    channel_message_id: msgId,
  })

  // Atualizar conversa
  await supabase
    .from('conversations')
    .update({
      last_message_at: new Date().toISOString(),
      last_message_preview: text.slice(0, 100),
      is_read: false,
      status: 'open',
    })
    .eq('id', conversation!.id)

  // Disparar automation-engine
  await supabase.functions.invoke('automation-engine', {
    body: {
      event: 'message_received',
      organizationId: channel.organization_id,
      payload: {
        conversation_id: conversation!.id,
        contact_id: contact!.id,
        channel_type: 'whatsapp',
        message_text: text,
      },
    },
  })
}

async function handleStatusUpdate(
  supabase: ReturnType<typeof createClient>,
  status: Record<string, unknown>
) {
  const msgId = status.id as string
  const statusType = status.status as string
  const timestamp = new Date(parseInt(status.timestamp as string) * 1000).toISOString()

  if (statusType === 'delivered') {
    await supabase
      .from('messages')
      .update({ delivered_at: timestamp })
      .eq('channel_message_id', msgId)
  } else if (statusType === 'read') {
    await supabase
      .from('messages')
      .update({ read_at: timestamp })
      .eq('channel_message_id', msgId)
  }
}
