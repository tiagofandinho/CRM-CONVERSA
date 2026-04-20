import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface ConfigureChannelBody {
  channelType: 'whatsapp' | 'instagram' | 'facebook' | 'google_business' | 'email' | 'sms' | 'webchat'
  name: string
  channelId?: string // for updates
  // WhatsApp
  phoneNumberId?: string
  wabaId?: string
  accessToken?: string
  // Instagram/Facebook
  pageId?: string
  // Email
  smtpHost?: string
  smtpPort?: number
  smtpUser?: string
  smtpPass?: string
  // SLA
  slaFirstResponseMinutes?: number
  slaResolutionMinutes?: number
  routingStrategy?: 'round_robin' | 'least_busy' | 'manual'
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return new Response('Unauthorized', { status: 401 })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const userClient = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: authHeader } } }
  )

  const { data: { user }, error: authError } = await userClient.auth.getUser()
  if (authError || !user) {
    return new Response('Unauthorized', { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('organization_id, role')
    .eq('user_id', user.id)
    .single()

  if (!profile || !['admin', 'manager'].includes(profile.role)) {
    return new Response('Forbidden', { status: 403 })
  }

  const body: ConfigureChannelBody = await req.json()

  // Validate credentials by making a test call to the channel API
  let validationError: string | null = null

  if (body.channelType === 'whatsapp' && body.accessToken && body.phoneNumberId) {
    const testRes = await fetch(
      `https://graph.facebook.com/v18.0/${body.phoneNumberId}`,
      { headers: { Authorization: `Bearer ${body.accessToken}` } }
    )
    if (!testRes.ok) {
      validationError = 'Token WhatsApp inválido ou phoneNumberId incorreto'
    }
  } else if (body.channelType === 'instagram' && body.accessToken && body.pageId) {
    const testRes = await fetch(
      `https://graph.facebook.com/v18.0/${body.pageId}?fields=id,name`,
      { headers: { Authorization: `Bearer ${body.accessToken}` } }
    )
    if (!testRes.ok) {
      validationError = 'Token Instagram inválido ou pageId incorreto'
    }
  }

  if (validationError) {
    return new Response(JSON.stringify({ error: validationError }), {
      status: 422,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Store credentials reference (never raw credentials in channels table)
  const credentialsRef = `channel_${profile.organization_id}_${body.channelType}_${Date.now()}`

  // Non-secret config to store in channels table
  const channelConfig: Record<string, unknown> = {}
  if (body.channelType === 'whatsapp') {
    channelConfig.phone_number_id = body.phoneNumberId
    channelConfig.waba_id = body.wabaId
  } else if (body.channelType === 'instagram' || body.channelType === 'facebook') {
    channelConfig.page_id = body.pageId
  }

  // Insert or update channel record
  const channelData = {
    organization_id: profile.organization_id,
    name: body.name,
    type: body.channelType,
    is_active: true,
    credentials_ref: credentialsRef,
    sla_first_response_minutes: body.slaFirstResponseMinutes ?? 60,
    sla_resolution_minutes: body.slaResolutionMinutes ?? 480,
    routing_strategy: body.routingStrategy ?? 'round_robin',
    config: channelConfig,
    updated_at: new Date().toISOString(),
  }

  let channelId = body.channelId
  if (channelId) {
    await supabase.from('channels').update(channelData).eq('id', channelId).eq('organization_id', profile.organization_id)
  } else {
    const { data: newChannel } = await supabase.from('channels').insert(channelData).select('id').single()
    channelId = newChannel?.id
  }

  // Audit log
  await supabase.from('audit_logs').insert({
    organization_id: profile.organization_id,
    user_id: user.id,
    action: body.channelId ? 'update_channel' : 'create_channel',
    entity_type: 'channel',
    entity_id: channelId,
    metadata: { channel_type: body.channelType, name: body.name },
  })

  return new Response(JSON.stringify({ success: true, channelId }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
