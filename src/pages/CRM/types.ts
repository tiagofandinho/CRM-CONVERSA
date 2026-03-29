export interface Pipeline {
  id: string;
  organization_id: string;
  name: string;
  description: string;
  is_default: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Stage {
  id: string;
  pipeline_id: string;
  name: string;
  color: string;
  position: number;
  deal_probability: number;
  is_won: boolean;
  is_lost: boolean;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  organization_id: string;
  name: string;
  domain: string;
  industry: string;
  size: string;
  phone: string;
  address: string;
  notes: string;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Deal {
  id: string;
  organization_id: string;
  pipeline_id: string;
  stage_id: string;
  contact_id: string | null;
  company_id: string | null;
  name: string;
  value: number;
  currency: string;
  expected_close_date: string | null;
  probability: number;
  status: 'open' | 'won' | 'lost';
  lost_reason: string;
  owner_id: string | null;
  position: number;
  created_at: string;
  updated_at: string;
  company?: Company;
  contact?: { id: string; name: string; email: string; phone: string };
  owner?: { id: string; full_name: string; avatar_url: string | null };
}

export interface Activity {
  id: string;
  organization_id: string;
  deal_id: string | null;
  contact_id: string | null;
  company_id: string | null;
  type: 'call' | 'meeting' | 'task' | 'email' | 'note';
  title: string;
  description: string;
  due_date: string | null;
  completed_at: string | null;
  is_completed: boolean;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
  owner?: { id: string; full_name: string };
}

export interface DealHistory {
  id: string;
  deal_id: string;
  user_id: string | null;
  action: string;
  old_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  created_at: string;
  user?: { id: string; full_name: string };
}

export interface CustomField {
  id: string;
  organization_id: string;
  entity_type: 'deal' | 'contact' | 'company';
  name: string;
  field_key: string;
  field_type: 'text' | 'number' | 'date' | 'datetime' | 'select' | 'multiselect' | 'checkbox' | 'url' | 'email' | 'phone' | 'currency';
  options: { label: string; value: string }[];
  is_required: boolean;
  default_value: string;
  position: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomFieldValue {
  id: string;
  field_id: string;
  entity_id: string;
  value: string;
  created_at: string;
  updated_at: string;
}

export type WorkflowTriggerType =
  | 'stage_changed'
  | 'deal_created'
  | 'deal_won'
  | 'deal_lost'
  | 'value_updated'
  | 'activity_completed'
  | 'deal_idle'
  | 'field_updated';

export type WorkflowActionType =
  | 'send_email'
  | 'create_activity'
  | 'update_field'
  | 'move_stage'
  | 'assign_owner'
  | 'add_tag'
  | 'remove_tag'
  | 'webhook'
  | 'delay'
  | 'create_task'
  | 'send_notification'
  | 'update_probability';

export interface Workflow {
  id: string;
  organization_id: string;
  pipeline_id: string | null;
  name: string;
  description: string;
  trigger_type: WorkflowTriggerType;
  trigger_config: Record<string, unknown>;
  is_active: boolean;
  execution_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  actions?: WorkflowAction[];
}

export interface WorkflowAction {
  id: string;
  workflow_id: string;
  action_type: WorkflowActionType;
  action_config: Record<string, unknown>;
  position: number;
  is_active: boolean;
  created_at: string;
}

export interface WorkflowLog {
  id: string;
  workflow_id: string;
  deal_id: string | null;
  trigger_type: string;
  trigger_data: Record<string, unknown>;
  actions_executed: Record<string, unknown>[];
  status: 'success' | 'failed' | 'partial';
  error_message: string;
  executed_at: string;
}

export interface CalendarIntegration {
  id: string;
  organization_id: string;
  user_id: string;
  provider: 'google' | 'outlook' | 'apple';
  calendar_id: string;
  sync_enabled: boolean;
  sync_direction: 'inbound' | 'outbound' | 'bidirectional';
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CalendarEvent {
  id: string;
  integration_id: string;
  external_id: string;
  activity_id: string | null;
  deal_id: string | null;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  location: string;
  attendees: { email: string; name?: string; status?: string }[];
  is_all_day: boolean;
  status: 'confirmed' | 'tentative' | 'cancelled';
  last_synced_at: string;
  created_at: string;
  updated_at: string;
}

export interface CRMReport {
  id: string;
  organization_id: string;
  name: string;
  description: string;
  report_type: 'pipeline_performance' | 'sales_forecast' | 'conversion_funnel' | 'activity_summary' | 'owner_performance' | 'deal_velocity' | 'win_loss_analysis' | 'revenue_by_source' | 'custom';
  config: Record<string, unknown>;
  filters: Record<string, unknown>;
  schedule_enabled: boolean;
  schedule_cron: string;
  schedule_recipients: string[];
  last_generated_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ABTest {
  id: string;
  organization_id: string;
  name: string;
  description: string;
  component: string;
  variants: { id: string; name: string; config: Record<string, unknown> }[];
  traffic_split: Record<string, number>;
  goal_metric: string;
  status: 'draft' | 'running' | 'paused' | 'completed';
  start_date: string | null;
  end_date: string | null;
  winner_variant: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ImportTemplate {
  id: string;
  organization_id: string;
  name: string;
  entity_type: 'deal' | 'contact' | 'company';
  field_mappings: { source: string; target: string; transform?: string }[];
  default_values: Record<string, unknown>;
  is_default: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}
