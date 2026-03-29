export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          slug: string
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          settings?: Json
          created_at?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          organization_id: string | null
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'admin' | 'lawyer' | 'attendant' | 'developer'
          permissions: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          organization_id?: string | null
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'lawyer' | 'attendant' | 'developer'
          permissions?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string | null
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'lawyer' | 'attendant' | 'developer'
          permissions?: Json
          created_at?: string
          updated_at?: string
        }
      }
      channels: {
        Row: {
          id: string
          organization_id: string
          type: 'instagram' | 'google_business' | 'whatsapp' | 'email'
          name: string
          config: Json
          status: 'active' | 'inactive' | 'error'
          last_sync_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          type: 'instagram' | 'google_business' | 'whatsapp' | 'email'
          name: string
          config?: Json
          status?: 'active' | 'inactive' | 'error'
          last_sync_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          type?: 'instagram' | 'google_business' | 'whatsapp' | 'email'
          name?: string
          config?: Json
          status?: 'active' | 'inactive' | 'error'
          last_sync_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      contacts: {
        Row: {
          id: string
          organization_id: string
          full_name: string | null
          phone: string | null
          email: string | null
          cpf_cnpj: string | null
          external_crm_id: string | null
          is_existing_client: boolean
          match_score: number | null
          tags: string[]
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          full_name?: string | null
          phone?: string | null
          email?: string | null
          cpf_cnpj?: string | null
          external_crm_id?: string | null
          is_existing_client?: boolean
          match_score?: number | null
          tags?: string[]
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          full_name?: string | null
          phone?: string | null
          email?: string | null
          cpf_cnpj?: string | null
          external_crm_id?: string | null
          is_existing_client?: boolean
          match_score?: number | null
          tags?: string[]
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      campaigns: {
        Row: {
          id: string
          organization_id: string
          platform: 'meta_ads' | 'google_ads'
          external_id: string
          name: string
          adset_name: string | null
          ad_name: string | null
          status: string
          metadata: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          platform: 'meta_ads' | 'google_ads'
          external_id: string
          name: string
          adset_name?: string | null
          ad_name?: string | null
          status?: string
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          platform?: 'meta_ads' | 'google_ads'
          external_id?: string
          name?: string
          adset_name?: string | null
          ad_name?: string | null
          status?: string
          metadata?: Json
          created_at?: string
          updated_at?: string
        }
      }
      conversations: {
        Row: {
          id: string
          organization_id: string
          contact_id: string
          channel_id: string | null
          assigned_to: string | null
          status: 'open' | 'in_progress' | 'resolved' | 'closed'
          priority: 'low' | 'normal' | 'high' | 'urgent'
          tags: string[]
          sla_deadline: string | null
          campaign_id: string | null
          utm_source: string | null
          utm_medium: string | null
          utm_campaign: string | null
          fbclid: string | null
          last_message_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          contact_id: string
          channel_id?: string | null
          assigned_to?: string | null
          status?: 'open' | 'in_progress' | 'resolved' | 'closed'
          priority?: 'low' | 'normal' | 'high' | 'urgent'
          tags?: string[]
          sla_deadline?: string | null
          campaign_id?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          fbclid?: string | null
          last_message_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          contact_id?: string
          channel_id?: string | null
          assigned_to?: string | null
          status?: 'open' | 'in_progress' | 'resolved' | 'closed'
          priority?: 'low' | 'normal' | 'high' | 'urgent'
          tags?: string[]
          sla_deadline?: string | null
          campaign_id?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          fbclid?: string | null
          last_message_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          sender_type: 'contact' | 'user' | 'bot'
          sender_id: string | null
          content: string | null
          media_urls: string[]
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          sender_type: 'contact' | 'user' | 'bot'
          sender_id?: string | null
          content?: string | null
          media_urls?: string[]
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          sender_type?: 'contact' | 'user' | 'bot'
          sender_id?: string | null
          content?: string | null
          media_urls?: string[]
          metadata?: Json
          created_at?: string
        }
      }
      flows: {
        Row: {
          id: string
          organization_id: string
          name: string
          description: string | null
          trigger_type: 'manual' | 'auto' | 'condition'
          trigger_config: Json
          is_active: boolean
          version: number
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          description?: string | null
          trigger_type?: 'manual' | 'auto' | 'condition'
          trigger_config?: Json
          is_active?: boolean
          version?: number
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          description?: string | null
          trigger_type?: 'manual' | 'auto' | 'condition'
          trigger_config?: Json
          is_active?: boolean
          version?: number
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      flow_nodes: {
        Row: {
          id: string
          flow_id: string
          type: 'message' | 'condition' | 'api_call' | 'wait' | 'transfer' | 'end'
          position_x: number
          position_y: number
          config: Json
          connections: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          flow_id: string
          type: 'message' | 'condition' | 'api_call' | 'wait' | 'transfer' | 'end'
          position_x?: number
          position_y?: number
          config?: Json
          connections?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          flow_id?: string
          type?: 'message' | 'condition' | 'api_call' | 'wait' | 'transfer' | 'end'
          position_x?: number
          position_y?: number
          config?: Json
          connections?: Json
          created_at?: string
          updated_at?: string
        }
      }
      flow_executions: {
        Row: {
          id: string
          flow_id: string
          conversation_id: string
          status: 'running' | 'completed' | 'failed' | 'cancelled'
          current_node_id: string | null
          execution_log: Json
          started_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          flow_id: string
          conversation_id: string
          status?: 'running' | 'completed' | 'failed' | 'cancelled'
          current_node_id?: string | null
          execution_log?: Json
          started_at?: string
          completed_at?: string | null
        }
        Update: {
          id?: string
          flow_id?: string
          conversation_id?: string
          status?: 'running' | 'completed' | 'failed' | 'cancelled'
          current_node_id?: string | null
          execution_log?: Json
          started_at?: string
          completed_at?: string | null
        }
      }
      audit_logs: {
        Row: {
          id: string
          organization_id: string
          user_id: string | null
          action: string
          resource_type: string
          resource_id: string | null
          changes: Json
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          user_id?: string | null
          action: string
          resource_type: string
          resource_id?: string | null
          changes?: Json
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string | null
          action?: string
          resource_type?: string
          resource_id?: string | null
          changes?: Json
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
      }
      webhooks: {
        Row: {
          id: string
          organization_id: string
          name: string
          url: string
          events: string[]
          secret: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          url: string
          events?: string[]
          secret: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          url?: string
          events?: string[]
          secret?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
