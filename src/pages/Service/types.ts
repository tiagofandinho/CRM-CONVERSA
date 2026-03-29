export type ServiceWorkflowTriggerType =
  | 'message_received'
  | 'conversation_started'
  | 'conversation_closed'
  | 'tag_added'
  | 'tag_removed'
  | 'agent_assigned'
  | 'agent_unassigned'
  | 'idle_timeout'
  | 'business_hours'
  | 'keyword_match'
  | 'channel_type';

export type ServiceWorkflowActionType =
  | 'send_message'
  | 'send_template'
  | 'assign_agent'
  | 'assign_team'
  | 'add_tag'
  | 'remove_tag'
  | 'close_conversation'
  | 'transfer_channel'
  | 'set_priority'
  | 'add_note'
  | 'trigger_flow'
  | 'webhook'
  | 'delay'
  | 'send_notification'
  | 'update_contact'
  | 'create_ticket';

export interface ServiceWorkflow {
  id: string;
  organization_id: string;
  name: string;
  description: string;
  trigger_type: ServiceWorkflowTriggerType;
  trigger_config: Record<string, unknown>;
  conditions: WorkflowCondition[];
  is_active: boolean;
  priority: number;
  channels: string[];
  created_by: string | null;
  created_at: string;
  updated_at: string;
  actions?: ServiceWorkflowAction[];
}

export interface WorkflowCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'greater_than' | 'less_than';
  value: string;
}

export interface ServiceWorkflowAction {
  id: string;
  workflow_id: string;
  action_type: ServiceWorkflowActionType;
  action_config: Record<string, unknown>;
  position: number;
  is_active: boolean;
  created_at: string;
}

export interface ServiceWorkflowLog {
  id: string;
  workflow_id: string;
  conversation_id: string | null;
  contact_id: string | null;
  trigger_type: string;
  trigger_data: Record<string, unknown>;
  actions_executed: Record<string, unknown>[];
  status: 'success' | 'failed' | 'partial' | 'skipped';
  error_message: string;
  execution_time_ms: number;
  executed_at: string;
}

export interface CannedResponse {
  id: string;
  organization_id: string;
  name: string;
  shortcut: string;
  content: string;
  category: string;
  channels: string[];
  variables: { name: string; default_value: string }[];
  is_active: boolean;
  usage_count: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export type RoutingActionType =
  | 'assign_agent'
  | 'assign_team'
  | 'round_robin'
  | 'least_busy'
  | 'skill_based';

export interface RoutingRule {
  id: string;
  organization_id: string;
  name: string;
  description: string;
  conditions: WorkflowCondition[];
  action_type: RoutingActionType;
  action_config: Record<string, unknown>;
  priority: number;
  is_active: boolean;
  channels: string[];
  business_hours_only: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceSettings {
  id: string;
  organization_id: string;
  business_hours: {
    enabled: boolean;
    timezone: string;
    schedule: Record<string, { start: string; end: string; enabled: boolean }>;
  };
  auto_assignment: boolean;
  assignment_method: 'round_robin' | 'least_busy' | 'manual';
  idle_timeout_minutes: number;
  auto_close_hours: number;
  welcome_message: string;
  away_message: string;
  offline_message: string;
  max_concurrent_chats: number;
  notification_settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}
