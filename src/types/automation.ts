export interface AutomationCondition {
  field: string
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'gt' | 'lt'
  value: string | number | boolean
  logic: 'AND' | 'OR'
}

export interface AutomationAction {
  type:
    | 'assign_agent'
    | 'assign_team'
    | 'add_tag'
    | 'remove_tag'
    | 'change_status'
    | 'send_canned_response'
    | 'create_deal'
    | 'fire_webhook'
  params: Record<string, unknown>
}

export interface Automation {
  id: string
  organization_id: string
  name: string
  is_active: boolean
  trigger_event: string
  conditions: AutomationCondition[]
  actions: AutomationAction[]
  execution_order: number
  created_at: string
  updated_at: string
}

export interface CreateAutomationInput {
  name: string
  trigger_event: string
  conditions: AutomationCondition[]
  actions: AutomationAction[]
  is_active?: boolean
}
