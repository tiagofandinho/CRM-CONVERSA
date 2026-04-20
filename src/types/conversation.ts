import type { ChannelType } from './channel'

export type ConversationStatus = 'open' | 'pending' | 'closed'

export interface Conversation {
  id: string
  organization_id: string
  channel_id: string
  channel_type: ChannelType
  contact_id: string | null
  assigned_to: string | null
  team_id: string | null
  status: ConversationStatus
  deal_id: string | null
  tags: string[]
  sla_first_response_due: string | null
  sla_resolution_due: string | null
  sla_first_response_met: boolean | null
  sla_resolution_met: boolean | null
  last_message_at: string | null
  last_message_preview: string | null
  is_read: boolean
  created_at: string
  updated_at: string
}

export interface Attachment {
  id: string
  url: string
  filename: string
  mime_type: string
  size_bytes: number
}

export interface Message {
  id: string
  conversation_id: string
  organization_id: string
  sender_type: 'contact' | 'agent' | 'bot' | 'system'
  sender_id: string | null
  content: string
  content_type: 'text' | 'image' | 'audio' | 'video' | 'document' | 'template'
  attachments: Attachment[]
  is_internal_note: boolean
  channel_message_id: string | null
  delivered_at: string | null
  read_at: string | null
  created_at: string
}

export interface InboxFilters {
  channel?: ChannelType | 'all'
  status?: ConversationStatus | 'mine' | 'all'
  assignee?: string | null
  sortBy?: 'newest' | 'oldest' | 'sla_urgency'
  cursor?: string
  limit?: number
}
