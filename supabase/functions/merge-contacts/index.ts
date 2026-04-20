import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface MergeContactsBody {
  survivorId: string
  duplicateId: string
  fieldChoices: Record<string, 'survivor' | 'duplicate'>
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

  if (!profile) {
    return new Response('Forbidden', { status: 403 })
  }

  const body: MergeContactsBody = await req.json()
  const { survivorId, duplicateId, fieldChoices } = body

  if (!survivorId || !duplicateId) {
    return new Response(JSON.stringify({ error: 'survivorId and duplicateId are required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Fetch both contacts — must belong to same org
  const [{ data: survivor }, { data: duplicate }] = await Promise.all([
    supabase.from('contacts').select('*').eq('id', survivorId).eq('organization_id', profile.organization_id).single(),
    supabase.from('contacts').select('*').eq('id', duplicateId).eq('organization_id', profile.organization_id).single(),
  ])

  if (!survivor || !duplicate) {
    return new Response(JSON.stringify({ error: 'One or both contacts not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Build merged fields based on user choices
  const mergedFields: Record<string, unknown> = {}
  const mergeableFields = ['full_name', 'email', 'phone', 'company_id', 'tags', 'custom_fields', 'attribution']

  for (const field of mergeableFields) {
    if (fieldChoices[field] === 'duplicate') {
      mergedFields[field] = duplicate[field as keyof typeof duplicate]
    } else {
      mergedFields[field] = survivor[field as keyof typeof survivor]
    }
  }

  // Merge tags (union of both)
  const mergedTags = Array.from(new Set([...(survivor.tags ?? []), ...(duplicate.tags ?? [])]))
  mergedFields['tags'] = mergedTags

  // Update survivor with merged fields
  const { error: updateError } = await supabase
    .from('contacts')
    .update({ ...mergedFields, updated_at: new Date().toISOString() })
    .eq('id', survivorId)

  if (updateError) {
    return new Response(JSON.stringify({ error: updateError.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Re-link conversations from duplicate to survivor
  await supabase.from('conversations').update({ contact_id: survivorId }).eq('contact_id', duplicateId)

  // Re-link deals from duplicate to survivor
  await supabase.from('deals').update({ contact_id: survivorId }).eq('contact_id', duplicateId)

  // Soft delete duplicate
  await supabase.from('contacts').update({ is_deleted: true, updated_at: new Date().toISOString() }).eq('id', duplicateId)

  // Audit log
  await supabase.from('audit_logs').insert({
    organization_id: profile.organization_id,
    user_id: user.id,
    action: 'merge_contacts',
    entity_type: 'contact',
    entity_id: survivorId,
    metadata: { survivor_id: survivorId, duplicate_id: duplicateId, field_choices: fieldChoices },
  })

  return new Response(JSON.stringify({ success: true, survivorId }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
