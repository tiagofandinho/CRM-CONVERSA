import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface MappedRow {
  full_name?: string
  email?: string
  phone?: string
  company_name?: string
  tags?: string[]
  custom_fields?: Record<string, unknown>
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

  const { mappedRows }: { mappedRows: MappedRow[] } = await req.json()

  if (!mappedRows?.length) {
    return new Response(JSON.stringify({ error: 'mappedRows is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const results = { imported: 0, skipped: 0, errors: [] as string[] }

  // Process in batches of 100
  const batchSize = 100
  for (let i = 0; i < mappedRows.length; i += batchSize) {
    const batch = mappedRows.slice(i, i + batchSize)

    for (const row of batch) {
      if (!row.full_name && !row.email && !row.phone) {
        results.skipped++
        continue
      }

      // Deduplication: check by email or phone
      const existing = row.email
        ? await supabase.from('contacts').select('id').eq('email', row.email).eq('organization_id', profile.organization_id).maybeSingle()
        : row.phone
        ? await supabase.from('contacts').select('id').eq('phone', row.phone).eq('organization_id', profile.organization_id).maybeSingle()
        : { data: null }

      if (existing.data) {
        results.skipped++
        continue
      }

      const { error } = await supabase.from('contacts').insert({
        organization_id: profile.organization_id,
        full_name: row.full_name ?? 'Sem nome',
        email: row.email ?? null,
        phone: row.phone ?? null,
        tags: row.tags ?? [],
        custom_fields: row.custom_fields ?? {},
      })

      if (error) {
        results.errors.push(`Linha ${i}: ${error.message}`)
      } else {
        results.imported++
      }
    }
  }

  // Audit log
  await supabase.from('audit_logs').insert({
    organization_id: profile.organization_id,
    user_id: user.id,
    action: 'import_contacts',
    entity_type: 'contact',
    entity_id: profile.organization_id,
    metadata: { imported: results.imported, skipped: results.skipped, total: mappedRows.length },
  })

  return new Response(JSON.stringify(results), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
