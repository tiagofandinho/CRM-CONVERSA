export interface Deal {
  id: string
  organization_id: string
  title: string
  value: number | null
  currency: string
  pipeline_id: string
  stage_id: string
  stage_order: number
  contact_id: string | null
  company_id: string | null
  assigned_to: string | null
  expected_close_date: string | null
  outcome: 'won' | 'lost' | null
  outcome_reason: string | null
  tags: string[]
  custom_fields: Record<string, unknown>
  is_deleted: boolean
  created_at: string
  updated_at: string
}

export interface Pipeline {
  id: string
  organization_id: string
  name: string
  is_default: boolean
  created_at: string
}

export interface PipelineStage {
  id: string
  pipeline_id: string
  name: string
  type: 'active' | 'won' | 'lost'
  color: string
  order: number
}

export interface CreateDealInput {
  title: string
  value?: number | null
  pipeline_id: string
  stage_id: string
  contact_id?: string | null
  company_id?: string | null
  assigned_to?: string | null
  expected_close_date?: string | null
  tags?: string[]
  custom_fields?: Record<string, unknown>
}

export interface MoveDealInput {
  dealId: string
  stageId: string
  order: number
}
