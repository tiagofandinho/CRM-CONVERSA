export interface Attribution {
  fbclid: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  utm_term: string | null
  meta_campaign_name: string | null
  meta_adset_name: string | null
  meta_ad_name: string | null
  captured_at: string
}

export interface Contact {
  id: string
  organization_id: string
  full_name: string
  email: string | null
  phone: string | null
  company_id: string | null
  tags: string[]
  custom_fields: Record<string, unknown>
  attribution: Attribution | null
  is_deleted: boolean
  created_at: string
  updated_at: string
}

export interface CreateContactInput {
  full_name: string
  email?: string | null
  phone?: string | null
  company_id?: string | null
  tags?: string[]
  custom_fields?: Record<string, unknown>
}

export interface ContactFilters {
  search?: string
  tags?: string[]
  company_id?: string
  channel?: string
  cursor?: string
  limit?: number
}
