import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const GOOGLE_PARTNER_KEY = Deno.env.get('GOOGLE_BUSINESS_PARTNER_KEY')

async function verifyGoogleSignature(body: string, signature: string): Promise<boolean> {
  // Google Business Messages uses HMAC-SHA512
  if (!GOOGLE_PARTNER_KEY) return true // skip in dev

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(GOOGLE_PARTNER_KEY),
    { name: 'HMAC', hash: 'SHA-512' },
    false,
    ['sign']
  )

  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body))
  const expected = btoa(String.fromCharCode(...new Uint8Array(mac)))

  return expected === signature
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  const body = await req.text()
  const signature = req.headers.get('X-Goog-Signature') ?? ''

  if (!await verifyGoogleSignature(body, signature)) {
    return new Response('Unauthorized', { status: 401 })
  }

  // Respond immediately
  const responsePromise = processGoogleEvent(body)
  if (typeof EdgeRuntime !== 'undefined') {
    EdgeRuntime.waitUntil(responsePromise)
  } else {
    await responsePromise
  }

  return new Response('OK', { status: 200 })
}

async function processGoogleEvent(rawBody: string) {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  let event: Record<string, unknown>
  try {
    event = JSON.parse(rawBody)
  } catch {
    return
  }

  const eventType = event.eventType as string
  const conversationId = event.conversationId as string
  const agentId = event.agent as string | undefined

  if (!conversationId) return

  if (eventType === 'MESSAGE') {
    const message = event.message as Record<string, unknown> | undefined
    if (!message) return

    const senderId = event.senderId as string
    const messageText = (message.text as string) ?? ''
    const messageId = message.messageId as string

    // Upsert contact by Google Business sender ID
    const { data: contact } = await supabase
      .from('contacts')
      .upsert(
        { full_name: senderId, custom_fields: { google_sender_id: senderId } },
        { onConflict: 'organization_id,phone', ignoreDuplicates: false }
      )
      .select('id, organization_id')
      .maybeSingle()

    if (!contact) return

    // Find or create conversation
    const { data: existingConvo } = await supabase
      .from('conversations')
      .select('id')
      .eq('contact_id', contact.id)
      .eq('channel_type', 'google_business')
      .neq('status', 'closed')
      .maybeSingle()

    let convoId = existingConvo?.id
    if (!convoId) {
      const { data: newConvo } = await supabase
        .from('conversations')
        .insert({
          organization_id: contact.organization_id,
          channel_type: 'google_business',
          contact_id: contact.id,
          status: 'open',
          tags: [],
        })
        .select('id')
        .single()
      convoId = newConvo?.id
    }

    if (!convoId) return

    // Insert message
    await supabase.from('messages').insert({
      conversation_id: convoId,
      organization_id: contact.organization_id,
      sender_type: 'contact',
      sender_id: null,
      content: messageText,
      content_type: 'text',
      attachments: [],
      channel_message_id: messageId,
    })

    // Update conversation last_message
    await supabase.from('conversations').update({
      last_message_at: new Date().toISOString(),
      last_message_preview: messageText.slice(0, 100),
    }).eq('id', convoId)

  } else if (eventType === 'RECEIPT') {
    const receiptType = event.receipts as string
    if (receiptType === 'READ') {
      await supabase.from('messages')
        .update({ read_at: new Date().toISOString() })
        .eq('channel_message_id', event.lastReadMessageId as string)
    }
  }
  // TYPING events: no action needed
}

declare const EdgeRuntime: { waitUntil: (p: Promise<unknown>) => void }
