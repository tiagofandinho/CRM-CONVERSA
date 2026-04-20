import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
const APP_URL = Deno.env.get('APP_URL') ?? 'https://app.conversacrm.com.br'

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

  if (!profile || profile.role !== 'admin') {
    return new Response('Forbidden — admin only', { status: 403 })
  }

  const { email, role }: { email: string; role: string } = await req.json()

  if (!email || !role) {
    return new Response(JSON.stringify({ error: 'email and role are required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Check not already a member
  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', email)
    .eq('organization_id', profile.organization_id)
    .maybeSingle()

  if (existingProfile) {
    return new Response(JSON.stringify({ error: 'Este e-mail já é membro da organização' }), {
      status: 409,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Create pending invite
  const token = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days

  const { error: inviteError } = await supabase.from('pending_invites').insert({
    organization_id: profile.organization_id,
    email,
    role,
    token,
    invited_by: user.id,
    expires_at: expiresAt,
  })

  if (inviteError) {
    return new Response(JSON.stringify({ error: inviteError.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Fetch org name for email
  const { data: org } = await supabase
    .from('organizations')
    .select('name')
    .eq('id', profile.organization_id)
    .single()

  const inviteUrl = `${APP_URL}/accept-invite?token=${token}`

  // Send invitation email via Resend
  if (RESEND_API_KEY) {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Conversa CRM <noreply@conversacrm.com.br>',
        to: email,
        subject: `Convite para ${org?.name ?? 'Conversa CRM'}`,
        html: `
          <h2>Você foi convidado para ${org?.name ?? 'Conversa CRM'}</h2>
          <p>Clique no link abaixo para aceitar o convite como <strong>${role}</strong>:</p>
          <a href="${inviteUrl}" style="background:#6366f1;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;">
            Aceitar convite
          </a>
          <p>Este link expira em 7 dias.</p>
        `,
      }),
    })
  }

  // Audit log
  await supabase.from('audit_logs').insert({
    organization_id: profile.organization_id,
    user_id: user.id,
    action: 'invite_member',
    entity_type: 'pending_invite',
    entity_id: token,
    metadata: { email, role },
  })

  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
