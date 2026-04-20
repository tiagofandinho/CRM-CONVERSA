export interface Organization {
  id: string
  name: string
  slug: string
  plan: 'starter' | 'growth' | 'business'
  plan_status: 'active' | 'trialing' | 'past_due' | 'canceled'
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  logo_url: string | null
  primary_color: string | null
  custom_domain: string | null
  timezone: string
  locale: string
  settings: Record<string, unknown>
  created_at: string
  updated_at: string
}
