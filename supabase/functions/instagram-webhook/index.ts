import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

Deno.serve(async (req) => {
  // Verificação do webhook pelo Meta (GET)
  if (req.method === 'GET') {
    const url = new URL(req.url)
    const mode = url.searchParams.get('hub.mode')
    const token = url.searchParams.get('hub.verify_token')
    const challenge = url.searchParams.get('hub.challenge')

    if (mode === 'subscribe' && token === Deno.env.get('INSTAGRAM_VERIFY_TOKEN')) {
      return new Response(challenge, { status: 200 })
    }
    return new Response('Forbidden', { status: 403 })
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const rawBody = await req.text()

  // Verificar assinatura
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

  const event = JSON.parse(rawBody)
  EdgeRuntime.waitUntil(processInstagramWebhook(event))

  return new Response('OK', { status: 200 })
})

async function processInstagramWebhook(event: Record<string, unknown>) {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  try {
    const entries = (event.entry as Record<string, unknown>[]) ?? []

    for (const entry of entries) {
      const messaging = (entry.messaging as Record<string, unknown>[]) ?? []

      for (const item of messaging) {
        // Ignorar echos (mensagens enviadas pelo próprio agente)
        if ((item.message as Record<string, unknown>)?.is_echo) continue

        if (item.message) {
          await handleInstagramMessage(supabase, entry, item)
        } else if (item.read) {
          await handleInstagramRead(supabase, item)
        }
      }
    }
  } catch (err) {
    console.error('Erro processando webhook Instagram:', err)
  }
}

async function handleInstagramMessage(
  supabase: ReturnType<typeof createClient>,
  entry: Record<string, unknown>,
  item: Record<string, unknown>
) {
  const pageId = entry.id as string
  const psid = (item.sender as Record<string, string>)?.id
  const msg = item.message as Record<string, unknown>
  const text = (msg?.text as string) ?? ''
  const msgId = msg?.mid as string

  if (!psid || !msgId) return

  // Evitar duplicatas
  const { data: existing } = await supabase
    .from('messages')
    .select('id')
    .eq('channel_message_id', msgId)
    .maybeSingle()
  if (existing) return

  // Buscar canal pelo page_id
  const { data: channel } = await supabase
    .from('channels')
    .select('id, organization_id')
    .eq('type', 'instagram')
    .contains('config', { page_id: pageId })
    .maybeSingle()

  if (!channel) return

  // Buscar ou criar contato pelo PSID
  let { data: contact } = await supabase
    .from('contacts')
    .select('id')
    .eq('organization_id', channel.organization_id)
    .eq('phone', `ig:${psid}`)
    .maybeSingle()

  if (!contact) {
    const { data: newContact } = await supabase
      .from('contacts')
      .insert({
        organization_id: channel.organization_id,
        full_name: `Instagram ${psid.slice(-6)}`,
        phone: `ig:${psid}`,
        tags: [],
        custom_fields: {},
        is_deleted: false,
      })
      .select('id')
      .single()
    contact = newContact
  }

  // Buscar ou criar conversa aberta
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
        channel_type: 'instagram',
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

  await supabase
    .from('conversations')
    .update({
      last_message_at: new Date().toISOString(),
      last_message_preview: text.slice(0, 100),
      is_read: false,
    })
    .eq('id', conversation!.id)

  await supabase.functions.invoke('automation-engine', {
    body: {
      event: 'message_received',
      organizationId: channel.organization_id,
      payload: { conversation_id: conversation!.id, contact_id: contact!.id, channel_type: 'instagram' },
    },
  })
}

async function handleInstagramRead(
  supabase: ReturnType<typeof createClient>,
  item: Record<string, unknown>
) {
  const read = item.read as Record<string, unknown>
  const watermark = read?.watermark as number
  if (!watermark) return

  // Marcar mensagens enviadas antes do watermark como lidas
  await supabase
    .from('messages')
    .update({ read_at: new Date(watermark).toISOString() })
    .eq('sender_type', 'agent')
    .is('read_at', null)
    .lt('created_at', new Date(watermark).toISOString())
}
