import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'https://esm.sh/stripe@14'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { apiVersion: '2023-10-16' })
const STRIPE_WEBHOOK_SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET')!
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  const signature = req.headers.get('stripe-signature')
  if (!signature) {
    return new Response('Missing signature', { status: 400 })
  }

  const body = await req.text()

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature, STRIPE_WEBHOOK_SECRET)
  } catch {
    return new Response('Invalid signature', { status: 400 })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const orgId = session.metadata?.organization_id
      if (!orgId) break

      const subscription = await stripe.subscriptions.retrieve(session.subscription as string)
      const priceId = subscription.items.data[0]?.price.id
      const plan = priceIdToPlan(priceId)

      await supabase.from('organizations').update({
        plan,
        plan_status: 'active',
        stripe_customer_id: session.customer as string,
        stripe_subscription_id: session.subscription as string,
        updated_at: new Date().toISOString(),
      }).eq('id', orgId)

      await writeAuditLog(supabase, orgId, 'stripe_checkout_completed', { plan, session_id: session.id })
      break
    }

    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      const { data: org } = await supabase
        .from('organizations')
        .select('id')
        .eq('stripe_subscription_id', sub.id)
        .single()
      if (!org) break

      const plan = priceIdToPlan(sub.items.data[0]?.price.id)
      const planStatus = stripeStatusToLocal(sub.status)

      await supabase.from('organizations').update({
        plan,
        plan_status: planStatus,
        updated_at: new Date().toISOString(),
      }).eq('id', org.id)

      await writeAuditLog(supabase, org.id, 'subscription_updated', { plan, status: planStatus })
      break
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription
      const { data: org } = await supabase
        .from('organizations')
        .select('id')
        .eq('stripe_subscription_id', sub.id)
        .single()
      if (!org) break

      await supabase.from('organizations').update({
        plan_status: 'canceled',
        updated_at: new Date().toISOString(),
      }).eq('id', org.id)

      await writeAuditLog(supabase, org.id, 'subscription_canceled', {})
      break
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice
      const { data: org } = await supabase
        .from('organizations')
        .select('id, name')
        .eq('stripe_customer_id', invoice.customer as string)
        .single()
      if (!org) break

      await supabase.from('organizations').update({
        plan_status: 'past_due',
        updated_at: new Date().toISOString(),
      }).eq('id', org.id)

      // Send notification email
      if (RESEND_API_KEY && invoice.customer_email) {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: 'Conversa CRM <financeiro@conversacrm.com.br>',
            to: invoice.customer_email,
            subject: 'Falha no pagamento — Conversa CRM',
            html: `<p>Houve uma falha no pagamento da sua assinatura. Por favor, atualize seu método de pagamento para manter o acesso.</p>`,
          }),
        })
      }

      await writeAuditLog(supabase, org.id, 'payment_failed', { invoice_id: invoice.id })
      break
    }

    case 'invoice.payment_succeeded': {
      const invoice = event.data.object as Stripe.Invoice
      const { data: org } = await supabase
        .from('organizations')
        .select('id')
        .eq('stripe_customer_id', invoice.customer as string)
        .single()
      if (!org) break

      await supabase.from('organizations').update({
        plan_status: 'active',
        updated_at: new Date().toISOString(),
      }).eq('id', org.id)

      await writeAuditLog(supabase, org.id, 'payment_succeeded', { invoice_id: invoice.id })
      break
    }
  }

  return new Response(JSON.stringify({ received: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

function priceIdToPlan(priceId: string | undefined): 'starter' | 'growth' | 'business' {
  const map: Record<string, 'starter' | 'growth' | 'business'> = {
    [Deno.env.get('STRIPE_PRICE_STARTER') ?? '']: 'starter',
    [Deno.env.get('STRIPE_PRICE_GROWTH') ?? '']: 'growth',
    [Deno.env.get('STRIPE_PRICE_BUSINESS') ?? '']: 'business',
  }
  return map[priceId ?? ''] ?? 'starter'
}

function stripeStatusToLocal(status: string): 'active' | 'trialing' | 'past_due' | 'canceled' {
  const map: Record<string, 'active' | 'trialing' | 'past_due' | 'canceled'> = {
    active: 'active',
    trialing: 'trialing',
    past_due: 'past_due',
    canceled: 'canceled',
    unpaid: 'past_due',
  }
  return map[status] ?? 'active'
}

async function writeAuditLog(
  supabase: ReturnType<typeof createClient>,
  orgId: string,
  action: string,
  metadata: Record<string, unknown>
) {
  await supabase.from('audit_logs').insert({
    organization_id: orgId,
    user_id: '00000000-0000-0000-0000-000000000000', // system
    action,
    entity_type: 'organization',
    entity_id: orgId,
    metadata,
  })
}
