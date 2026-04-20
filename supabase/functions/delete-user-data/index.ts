import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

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

  const { contactId }: { contactId: string } = await req.json()

  // Verify contact belongs to the org
  const { data: contact } = await supabase
    .from('contacts')
    .select('id')
    .eq('id', contactId)
    .eq('organization_id', profile.organization_id)
    .single()

  if (!contact) {
    return new Response(JSON.stringify({ error: 'Contato não encontrado' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Anonymize PII — retain conversation/message records for audit purposes
  await supabase.from('contacts').update({
    full_name: 'Anônimo',
    email: null,
    phone: null,
    company_id: null,
    attribution: null,
    custom_fields: {},
    tags: [],
    is_deleted: true,
    updated_at: new Date().toISOString(),
  }).eq('id', contactId)

  // Final audit log entry
  await supabase.from('audit_logs').insert({
    organization_id: profile.organization_id,
    user_id: user.id,
    action: 'delete_user_data_lgpd',
    entity_type: 'contact',
    entity_id: contactId,
    metadata: { reason: 'LGPD right to be forgotten request' },
  })

  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
