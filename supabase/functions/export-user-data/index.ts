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

  if (!profile) {
    return new Response('Forbidden', { status: 403 })
  }

  const { contactId }: { contactId: string } = await req.json()

  // Caller must be admin or the data subject themselves
  const isAdmin = ['admin', 'manager'].includes(profile.role)
  if (!isAdmin) {
    // Check if the contact belongs to the requesting user
    const { data: contact } = await supabase
      .from('contacts')
      .select('id, email, phone')
      .eq('id', contactId)
      .eq('organization_id', profile.organization_id)
      .single()

    const userProfile = await supabase
      .from('profiles')
      .select('email')
      .eq('user_id', user.id)
      .single()

    if (!contact || contact.email !== userProfile.data?.email) {
      return new Response('Forbidden', { status: 403 })
    }
  }

  // Compile all data for the contact
  const [
    { data: contact },
    { data: conversations },
    { data: deals },
    { data: activities },
  ] = await Promise.all([
    supabase.from('contacts').select('*').eq('id', contactId).eq('organization_id', profile.organization_id).single(),
    supabase.from('conversations').select('*, messages(*)').eq('contact_id', contactId),
    supabase.from('deals').select('*').eq('contact_id', contactId),
    supabase.from('audit_logs').select('*').eq('entity_id', contactId).eq('entity_type', 'contact'),
  ])

  const exportData = {
    exported_at: new Date().toISOString(),
    contact,
    conversations: conversations ?? [],
    deals: deals ?? [],
    activities: activities ?? [],
  }

  const json = JSON.stringify(exportData, null, 2)
  const filename = `lgpd-export-${contactId}-${Date.now()}.json`

  // Upload to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from('data-exports')
    .upload(filename, new Blob([json], { type: 'application/json' }), {
      contentType: 'application/json',
      upsert: false,
    })

  if (uploadError) {
    return new Response(JSON.stringify({ error: uploadError.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Create signed URL valid for 24 hours
  const { data: signedUrlData } = await supabase.storage
    .from('data-exports')
    .createSignedUrl(filename, 24 * 60 * 60)

  // Audit log
  await supabase.from('audit_logs').insert({
    organization_id: profile.organization_id,
    user_id: user.id,
    action: 'export_user_data',
    entity_type: 'contact',
    entity_id: contactId,
    metadata: { filename },
  })

  return new Response(JSON.stringify({ downloadUrl: signedUrlData?.signedUrl }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
