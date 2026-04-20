import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { event, organizationId, payload } = await req.json()

    if (!event || !organizationId) {
      return new Response(JSON.stringify({ error: 'event e organizationId são obrigatórios.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    // Buscar automações ativas para este evento, na ordem de execução
    const { data: automations } = await supabase
      .from('automations')
      .select('*')
      .eq('organization_id', organizationId)
      .eq('is_active', true)
      .eq('trigger_event', event)
      .order('execution_order', { ascending: true })

    if (!automations?.length) {
      return new Response(JSON.stringify({ matched: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    let matched = 0

    for (const automation of automations) {
      const conditionsMet = evaluateConditions(automation.conditions ?? [], payload ?? {})

      if (!conditionsMet) continue

      matched++
      let outcome = 'success'
      let errorMessage = null

      try {
        for (const action of automation.actions ?? []) {
          await executeAction(supabase, action, payload, organizationId)
        }
      } catch (err) {
        outcome = 'error'
        errorMessage = err instanceof Error ? err.message : String(err)
        console.error(`Erro na automação ${automation.id}:`, err)
      }

      // Registrar execução
      await supabase.from('automation_execution_logs').insert({
        automation_id: automation.id,
        trigger_event: event,
        conversation_id: payload?.conversation_id ?? null,
        outcome,
        error_message: errorMessage,
        executed_at: new Date().toISOString(),
      })
    }

    return new Response(
      JSON.stringify({ matched }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error('Erro no automation-engine:', err)
    return new Response(
      JSON.stringify({ error: 'Erro interno.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

function evaluateConditions(
  conditions: Array<{ field: string; operator: string; value: unknown; logic: string }>,
  payload: Record<string, unknown>
): boolean {
  if (!conditions.length) return true

  let result = true

  for (let i = 0; i < conditions.length; i++) {
    const cond = conditions[i]
    const fieldValue = getNestedValue(payload, cond.field)
    const condResult = evaluateSingleCondition(fieldValue, cond.operator, cond.value)

    if (i === 0) {
      result = condResult
    } else {
      if (cond.logic === 'OR') {
        result = result || condResult
      } else {
        result = result && condResult
      }
    }
  }

  return result
}

function evaluateSingleCondition(fieldValue: unknown, operator: string, condValue: unknown): boolean {
  switch (operator) {
    case 'equals': return fieldValue === condValue
    case 'not_equals': return fieldValue !== condValue
    case 'contains': return typeof fieldValue === 'string' && fieldValue.includes(String(condValue))
    case 'not_contains': return typeof fieldValue === 'string' && !fieldValue.includes(String(condValue))
    case 'gt': return Number(fieldValue) > Number(condValue)
    case 'lt': return Number(fieldValue) < Number(condValue)
    default: return false
  }
}

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce((current: unknown, key) => {
    if (current && typeof current === 'object') {
      return (current as Record<string, unknown>)[key]
    }
    return undefined
  }, obj)
}

async function executeAction(
  supabase: ReturnType<typeof createClient>,
  action: { type: string; params: Record<string, unknown> },
  payload: Record<string, unknown>,
  organizationId: string
) {
  const conversationId = payload?.conversation_id as string

  switch (action.type) {
    case 'assign_agent':
      if (conversationId && action.params.agent_id) {
        await supabase
          .from('conversations')
          .update({ assigned_to: action.params.agent_id })
          .eq('id', conversationId)
      }
      break

    case 'assign_team':
      if (conversationId && action.params.team_id) {
        await supabase
          .from('conversations')
          .update({ team_id: action.params.team_id })
          .eq('id', conversationId)
      }
      break

    case 'add_tag':
      if (conversationId && action.params.tag) {
        const { data: conv } = await supabase
          .from('conversations')
          .select('tags')
          .eq('id', conversationId)
          .single()
        const tags = [...(conv?.tags ?? []), action.params.tag]
        await supabase
          .from('conversations')
          .update({ tags: [...new Set(tags)] })
          .eq('id', conversationId)
      }
      break

    case 'remove_tag':
      if (conversationId && action.params.tag) {
        const { data: conv } = await supabase
          .from('conversations')
          .select('tags')
          .eq('id', conversationId)
          .single()
        await supabase
          .from('conversations')
          .update({ tags: (conv?.tags ?? []).filter((t: string) => t !== action.params.tag) })
          .eq('id', conversationId)
      }
      break

    case 'change_status':
      if (conversationId && action.params.status) {
        await supabase
          .from('conversations')
          .update({ status: action.params.status })
          .eq('id', conversationId)
      }
      break

    case 'send_canned_response':
      if (conversationId && action.params.canned_response_id) {
        const { data: canned } = await supabase
          .from('canned_responses')
          .select('body')
          .eq('id', action.params.canned_response_id)
          .single()
        if (canned) {
          await supabase.functions.invoke('send-message', {
            body: { conversationId, text: canned.body, isInternalNote: false },
          })
        }
      }
      break

    case 'create_deal':
      if (payload.contact_id) {
        const { data: pipeline } = await supabase
          .from('pipelines')
          .select('id, pipeline_stages(id)')
          .eq('organization_id', organizationId)
          .eq('is_default', true)
          .single()

        if (pipeline) {
          const firstStage = (pipeline as Record<string, unknown[]>).pipeline_stages?.[0] as Record<string, string>
          await supabase.from('deals').insert({
            organization_id: organizationId,
            title: action.params.title ?? 'Novo negócio (automação)',
            pipeline_id: pipeline.id,
            stage_id: firstStage?.id,
            contact_id: payload.contact_id,
            currency: 'BRL',
            tags: [],
            custom_fields: {},
            is_deleted: false,
          })
        }
      }
      break

    case 'fire_webhook':
      if (action.params.url) {
        await fetch(action.params.url as string, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event: payload, organizationId }),
          signal: AbortSignal.timeout(5000),
        }).catch((err) => console.warn('Webhook falhou:', err))
      }
      break
  }
}
