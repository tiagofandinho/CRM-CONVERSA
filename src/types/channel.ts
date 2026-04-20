export type ChannelType =
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'google_business'
  | 'email'
  | 'sms'
  | 'webchat'

export interface Channel {
  id: string
  organization_id: string
  name: string
  type: ChannelType
  is_active: boolean
  credentials_ref: string
  sla_first_response_minutes: number
  sla_resolution_minutes: number
  routing_strategy: 'round_robin' | 'least_busy' | 'manual'
  config: Record<string, unknown>
  created_at: string
  updated_at: string
}
