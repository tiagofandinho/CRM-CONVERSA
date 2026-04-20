export interface Company {
  id: string
  organization_id: string
  name: string
  domain: string | null
  industry: string | null
  size: string | null
  tags: string[]
  custom_fields: Record<string, unknown>
  is_deleted: boolean
  created_at: string
  updated_at: string
}

export interface CreateCompanyInput {
  name: string
  domain?: string | null
  industry?: string | null
  size?: string | null
  tags?: string[]
  custom_fields?: Record<string, unknown>
}

export interface CompanyFilters {
  search?: string
  tags?: string[]
  cursor?: string
  limit?: number
}
