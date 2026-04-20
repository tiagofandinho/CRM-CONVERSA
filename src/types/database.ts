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
          plan: 'starter' | 'growth' | 'business'
          plan_status: 'active' | 'trialing' | 'past_due' | 'canceled'
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          logo_url: string | null
          primary_color: string | null
          custom_domain: string | null
          timezone: string
          locale: string
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          plan?: 'starter' | 'growth' | 'business'
          plan_status?: 'active' | 'trialing' | 'past_due' | 'canceled'
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          logo_url?: string | null
          primary_color?: string | null
          custom_domain?: string | null
          timezone?: string
          locale?: string
          settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          plan?: 'starter' | 'growth' | 'business'
          plan_status?: 'active' | 'trialing' | 'past_due' | 'canceled'
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          logo_url?: string | null
          primary_color?: string | null
          custom_domain?: string | null
          timezone?: string
          locale?: string
          settings?: Json
          created_at?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          user_id: string
          organization_id: string | null
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'admin' | 'manager' | 'agent' | 'viewer'
          is_active: boolean
          permissions: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          user_id?: string
          organization_id?: string | null
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'manager' | 'agent' | 'viewer'
          is_active?: boolean
          permissions?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          organization_id?: string | null
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'admin' | 'manager' | 'agent' | 'viewer'
          is_active?: boolean
          permissions?: Json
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
          company_id: string | null
          cpf_cnpj: string | null
          external_crm_id: string | null
          tags: string[]
          custom_fields: Json
          attribution: Json | null
          is_deleted: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          full_name?: string | null
          phone?: string | null
          email?: string | null
          company_id?: string | null
          cpf_cnpj?: string | null
          external_crm_id?: string | null
          tags?: string[]
          custom_fields?: Json
          attribution?: Json | null
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          full_name?: string | null
          phone?: string | null
          email?: string | null
          company_id?: string | null
          cpf_cnpj?: string | null
          external_crm_id?: string | null
          tags?: string[]
          custom_fields?: Json
          attribution?: Json | null
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      companies: {
        Row: {
          id: string
          organization_id: string
          name: string
          domain: string | null
          industry: string | null
          size: string | null
          tags: string[]
          custom_fields: Json
          is_deleted: boolean
          owner_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          domain?: string | null
          industry?: string | null
          size?: string | null
          tags?: string[]
          custom_fields?: Json
          is_deleted?: boolean
          owner_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          domain?: string | null
          industry?: string | null
          size?: string | null
          tags?: string[]
          custom_fields?: Json
          is_deleted?: boolean
          owner_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      channels: {
        Row: {
          id: string
          organization_id: string
          type: 'whatsapp' | 'instagram' | 'facebook' | 'google_business' | 'email' | 'sms' | 'webchat'
          name: string
          is_active: boolean
          credentials_ref: string | null
          sla_first_response_minutes: number
          sla_resolution_minutes: number
          routing_strategy: 'round_robin' | 'least_busy' | 'manual'
          config: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          type: 'whatsapp' | 'instagram' | 'facebook' | 'google_business' | 'email' | 'sms' | 'webchat'
          name: string
          is_active?: boolean
          credentials_ref?: string | null
          sla_first_response_minutes?: number
          sla_resolution_minutes?: number
          routing_strategy?: 'round_robin' | 'least_busy' | 'manual'
          config?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          type?: 'whatsapp' | 'instagram' | 'facebook' | 'google_business' | 'email' | 'sms' | 'webchat'
          name?: string
          is_active?: boolean
          credentials_ref?: string | null
          sla_first_response_minutes?: number
          sla_resolution_minutes?: number
          routing_strategy?: 'round_robin' | 'least_busy' | 'manual'
          config?: Json
          created_at?: string
          updated_at?: string
        }
      }
      conversations: {
        Row: {
          id: string
          organization_id: string
          channel_id: string | null
          channel_type: string
          contact_id: string | null
          assigned_to: string | null
          team_id: string | null
          status: 'open' | 'pending' | 'closed'
          deal_id: string | null
          tags: string[]
          sla_first_response_due: string | null
          sla_resolution_due: string | null
          sla_first_response_met: boolean | null
          sla_resolution_met: boolean | null
          last_message_at: string | null
          last_message_preview: string | null
          is_read: boolean
          campaign_id: string | null
          utm_source: string | null
          utm_medium: string | null
          utm_campaign: string | null
          fbclid: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          channel_id?: string | null
          channel_type?: string
          contact_id?: string | null
          assigned_to?: string | null
          team_id?: string | null
          status?: 'open' | 'pending' | 'closed'
          deal_id?: string | null
          tags?: string[]
          sla_first_response_due?: string | null
          sla_resolution_due?: string | null
          sla_first_response_met?: boolean | null
          sla_resolution_met?: boolean | null
          last_message_at?: string | null
          last_message_preview?: string | null
          is_read?: boolean
          campaign_id?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          fbclid?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          channel_id?: string | null
          channel_type?: string
          contact_id?: string | null
          assigned_to?: string | null
          team_id?: string | null
          status?: 'open' | 'pending' | 'closed'
          deal_id?: string | null
          tags?: string[]
          sla_first_response_due?: string | null
          sla_resolution_due?: string | null
          sla_first_response_met?: boolean | null
          sla_resolution_met?: boolean | null
          last_message_at?: string | null
          last_message_preview?: string | null
          is_read?: boolean
          campaign_id?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          fbclid?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          organization_id: string
          sender_type: 'contact' | 'agent' | 'bot' | 'system'
          sender_id: string | null
          content: string | null
          content_type: 'text' | 'image' | 'audio' | 'video' | 'document' | 'template'
          attachments: Json
          is_internal_note: boolean
          channel_message_id: string | null
          delivered_at: string | null
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          organization_id: string
          sender_type: 'contact' | 'agent' | 'bot' | 'system'
          sender_id?: string | null
          content?: string | null
          content_type?: 'text' | 'image' | 'audio' | 'video' | 'document' | 'template'
          attachments?: Json
          is_internal_note?: boolean
          channel_message_id?: string | null
          delivered_at?: string | null
          read_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          organization_id?: string
          sender_type?: 'contact' | 'agent' | 'bot' | 'system'
          sender_id?: string | null
          content?: string | null
          content_type?: 'text' | 'image' | 'audio' | 'video' | 'document' | 'template'
          attachments?: Json
          is_internal_note?: boolean
          channel_message_id?: string | null
          delivered_at?: string | null
          read_at?: string | null
          created_at?: string
        }
      }
      pipelines: {
        Row: {
          id: string
          organization_id: string
          name: string
          is_default: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          is_default?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          is_default?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      pipeline_stages: {
        Row: {
          id: string
          pipeline_id: string
          name: string
          type: 'active' | 'won' | 'lost'
          color: string
          order: number
          created_at: string
        }
        Insert: {
          id?: string
          pipeline_id: string
          name: string
          type?: 'active' | 'won' | 'lost'
          color?: string
          order?: number
          created_at?: string
        }
        Update: {
          id?: string
          pipeline_id?: string
          name?: string
          type?: 'active' | 'won' | 'lost'
          color?: string
          order?: number
          created_at?: string
        }
      }
      deals: {
        Row: {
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
          custom_fields: Json
          is_deleted: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          title: string
          value?: number | null
          currency?: string
          pipeline_id: string
          stage_id: string
          stage_order?: number
          contact_id?: string | null
          company_id?: string | null
          assigned_to?: string | null
          expected_close_date?: string | null
          outcome?: 'won' | 'lost' | null
          outcome_reason?: string | null
          tags?: string[]
          custom_fields?: Json
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          title?: string
          value?: number | null
          currency?: string
          pipeline_id?: string
          stage_id?: string
          stage_order?: number
          contact_id?: string | null
          company_id?: string | null
          assigned_to?: string | null
          expected_close_date?: string | null
          outcome?: 'won' | 'lost' | null
          outcome_reason?: string | null
          tags?: string[]
          custom_fields?: Json
          is_deleted?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      canned_responses: {
        Row: {
          id: string
          organization_id: string
          title: string
          shortcut: string
          body: string
          category: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          title: string
          shortcut: string
          body: string
          category?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          title?: string
          shortcut?: string
          body?: string
          category?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      automations: {
        Row: {
          id: string
          organization_id: string
          name: string
          is_active: boolean
          trigger_event: string
          conditions: Json
          actions: Json
          execution_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          is_active?: boolean
          trigger_event: string
          conditions?: Json
          actions?: Json
          execution_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          is_active?: boolean
          trigger_event?: string
          conditions?: Json
          actions?: Json
          execution_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          type: string
          title: string
          body: string | null
          entity_type: string | null
          entity_id: string | null
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          user_id: string
          type: string
          title: string
          body?: string | null
          entity_type?: string | null
          entity_id?: string | null
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string
          type?: string
          title?: string
          body?: string | null
          entity_type?: string | null
          entity_id?: string | null
          is_read?: boolean
          created_at?: string
        }
      }
      custom_fields: {
        Row: {
          id: string
          organization_id: string
          entity_type: 'contact' | 'company' | 'deal'
          name: string
          label: string
          field_type: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multi_select'
          options: string[] | null
          is_required: boolean
          display_order: number
          created_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          entity_type: 'contact' | 'company' | 'deal'
          name: string
          label: string
          field_type?: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multi_select'
          options?: string[] | null
          is_required?: boolean
          display_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          entity_type?: 'contact' | 'company' | 'deal'
          name?: string
          label?: string
          field_type?: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multi_select'
          options?: string[] | null
          is_required?: boolean
          display_order?: number
          created_at?: string
        }
      }
      custom_field_values: {
        Row: {
          id: string
          organization_id: string
          custom_field_id: string
          entity_id: string
          value: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          custom_field_id: string
          entity_id: string
          value: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          custom_field_id?: string
          entity_id?: string
          value?: Json
          created_at?: string
          updated_at?: string
        }
      }
      pending_invites: {
        Row: {
          id: string
          organization_id: string
          email: string
          role: 'admin' | 'manager' | 'agent' | 'viewer'
          invited_by: string | null
          token: string
          expires_at: string
          accepted_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          email: string
          role?: 'admin' | 'manager' | 'agent' | 'viewer'
          invited_by?: string | null
          token?: string
          expires_at?: string
          accepted_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          email?: string
          role?: 'admin' | 'manager' | 'agent' | 'viewer'
          invited_by?: string | null
          token?: string
          expires_at?: string
          accepted_at?: string | null
          created_at?: string
        }
      }
      // CRM module tables (legacy — use global hooks when possible)
      crm_pipelines: {
        Row: {
          id: string
          organization_id: string
          name: string
          description: string
          is_default: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          description?: string
          is_default?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          description?: string
          is_default?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      crm_stages: {
        Row: {
          id: string
          pipeline_id: string
          name: string
          color: string
          position: number
          deal_probability: number
          is_won: boolean
          is_lost: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          pipeline_id: string
          name: string
          color?: string
          position?: number
          deal_probability?: number
          is_won?: boolean
          is_lost?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          pipeline_id?: string
          name?: string
          color?: string
          position?: number
          deal_probability?: number
          is_won?: boolean
          is_lost?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      crm_deals: {
        Row: {
          id: string
          organization_id: string
          pipeline_id: string
          stage_id: string
          contact_id: string | null
          company_id: string | null
          owner_id: string | null
          name: string
          value: number
          currency: string
          expected_close_date: string | null
          probability: number
          status: 'open' | 'won' | 'lost'
          position: number
          lost_reason: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          pipeline_id: string
          stage_id: string
          contact_id?: string | null
          company_id?: string | null
          owner_id?: string | null
          name: string
          value?: number
          currency?: string
          expected_close_date?: string | null
          probability?: number
          status?: 'open' | 'won' | 'lost'
          position?: number
          lost_reason?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          pipeline_id?: string
          stage_id?: string
          contact_id?: string | null
          company_id?: string | null
          owner_id?: string | null
          name?: string
          value?: number
          currency?: string
          expected_close_date?: string | null
          probability?: number
          status?: 'open' | 'won' | 'lost'
          position?: number
          lost_reason?: string
          created_at?: string
          updated_at?: string
        }
      }
      crm_companies: {
        Row: {
          id: string
          organization_id: string
          name: string
          domain: string
          industry: string
          size: string
          phone: string
          address: string
          notes: string
          owner_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          domain?: string
          industry?: string
          size?: string
          phone?: string
          address?: string
          notes?: string
          owner_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          domain?: string
          industry?: string
          size?: string
          phone?: string
          address?: string
          notes?: string
          owner_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      crm_activities: {
        Row: {
          id: string
          organization_id: string
          deal_id: string | null
          contact_id: string | null
          company_id: string | null
          type: 'call' | 'meeting' | 'task' | 'email' | 'note'
          title: string
          description: string
          due_date: string | null
          completed_at: string | null
          is_completed: boolean
          owner_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          deal_id?: string | null
          contact_id?: string | null
          company_id?: string | null
          type?: 'call' | 'meeting' | 'task' | 'email' | 'note'
          title: string
          description?: string
          due_date?: string | null
          completed_at?: string | null
          is_completed?: boolean
          owner_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          deal_id?: string | null
          contact_id?: string | null
          company_id?: string | null
          type?: 'call' | 'meeting' | 'task' | 'email' | 'note'
          title?: string
          description?: string
          due_date?: string | null
          completed_at?: string | null
          is_completed?: boolean
          owner_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      crm_deal_history: {
        Row: {
          id: string
          deal_id: string
          user_id: string | null
          action: string
          old_value: Json | null
          new_value: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          deal_id: string
          user_id?: string | null
          action: string
          old_value?: Json | null
          new_value?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          deal_id?: string
          user_id?: string | null
          action?: string
          old_value?: Json | null
          new_value?: Json | null
          created_at?: string
        }
      }
      crm_workflows: {
        Row: {
          id: string
          organization_id: string
          pipeline_id: string | null
          name: string
          description: string
          trigger_type: string
          trigger_config: Json
          is_active: boolean
          execution_order: number
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          pipeline_id?: string | null
          name: string
          description?: string
          trigger_type: string
          trigger_config?: Json
          is_active?: boolean
          execution_order?: number
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          pipeline_id?: string | null
          name?: string
          description?: string
          trigger_type?: string
          trigger_config?: Json
          is_active?: boolean
          execution_order?: number
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      crm_workflow_actions: {
        Row: {
          id: string
          workflow_id: string
          action_type: string
          action_config: Json
          position: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          workflow_id: string
          action_type: string
          action_config?: Json
          position?: number
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          workflow_id?: string
          action_type?: string
          action_config?: Json
          position?: number
          is_active?: boolean
          created_at?: string
        }
      }
      crm_workflow_logs: {
        Row: {
          id: string
          workflow_id: string
          deal_id: string | null
          trigger_type: string
          trigger_data: Json
          actions_executed: Json
          status: 'success' | 'failed' | 'partial'
          error_message: string
          executed_at: string
        }
        Insert: {
          id?: string
          workflow_id: string
          deal_id?: string | null
          trigger_type: string
          trigger_data?: Json
          actions_executed?: Json
          status?: 'success' | 'failed' | 'partial'
          error_message?: string
          executed_at?: string
        }
        Update: {
          id?: string
          workflow_id?: string
          deal_id?: string | null
          trigger_type?: string
          trigger_data?: Json
          actions_executed?: Json
          status?: 'success' | 'failed' | 'partial'
          error_message?: string
          executed_at?: string
        }
      }
      crm_calendar_integrations: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          provider: 'google' | 'outlook' | 'apple'
          calendar_id: string
          sync_enabled: boolean
          sync_direction: 'inbound' | 'outbound' | 'bidirectional'
          last_synced_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          user_id: string
          provider: 'google' | 'outlook' | 'apple'
          calendar_id: string
          sync_enabled?: boolean
          sync_direction?: 'inbound' | 'outbound' | 'bidirectional'
          last_synced_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string
          provider?: 'google' | 'outlook' | 'apple'
          calendar_id?: string
          sync_enabled?: boolean
          sync_direction?: 'inbound' | 'outbound' | 'bidirectional'
          last_synced_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      crm_calendar_events: {
        Row: {
          id: string
          integration_id: string
          external_id: string
          activity_id: string | null
          deal_id: string | null
          title: string
          description: string
          start_time: string
          end_time: string
          location: string
          attendees: Json
          is_all_day: boolean
          status: 'confirmed' | 'tentative' | 'cancelled'
          last_synced_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          integration_id: string
          external_id: string
          activity_id?: string | null
          deal_id?: string | null
          title: string
          description?: string
          start_time: string
          end_time: string
          location?: string
          attendees?: Json
          is_all_day?: boolean
          status?: 'confirmed' | 'tentative' | 'cancelled'
          last_synced_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          integration_id?: string
          external_id?: string
          activity_id?: string | null
          deal_id?: string | null
          title?: string
          description?: string
          start_time?: string
          end_time?: string
          location?: string
          attendees?: Json
          is_all_day?: boolean
          status?: 'confirmed' | 'tentative' | 'cancelled'
          last_synced_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      crm_reports: {
        Row: {
          id: string
          organization_id: string
          name: string
          description: string
          report_type: string
          config: Json
          filters: Json
          schedule_enabled: boolean
          schedule_cron: string
          schedule_recipients: string[]
          last_generated_at: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          description?: string
          report_type: string
          config?: Json
          filters?: Json
          schedule_enabled?: boolean
          schedule_cron?: string
          schedule_recipients?: string[]
          last_generated_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          description?: string
          report_type?: string
          config?: Json
          filters?: Json
          schedule_enabled?: boolean
          schedule_cron?: string
          schedule_recipients?: string[]
          last_generated_at?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      crm_custom_fields: {
        Row: {
          id: string
          organization_id: string
          entity_type: 'deal' | 'contact' | 'company'
          name: string
          field_key: string
          field_type: 'text' | 'number' | 'date' | 'datetime' | 'select' | 'multiselect' | 'checkbox' | 'url' | 'email' | 'phone' | 'currency'
          options: Json
          is_required: boolean
          default_value: string
          position: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          entity_type: 'deal' | 'contact' | 'company'
          name: string
          field_key: string
          field_type?: 'text' | 'number' | 'date' | 'datetime' | 'select' | 'multiselect' | 'checkbox' | 'url' | 'email' | 'phone' | 'currency'
          options?: Json
          is_required?: boolean
          default_value?: string
          position?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          entity_type?: 'deal' | 'contact' | 'company'
          name?: string
          field_key?: string
          field_type?: 'text' | 'number' | 'date' | 'datetime' | 'select' | 'multiselect' | 'checkbox' | 'url' | 'email' | 'phone' | 'currency'
          options?: Json
          is_required?: boolean
          default_value?: string
          position?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      crm_custom_field_values: {
        Row: {
          id: string
          field_id: string
          entity_id: string
          value: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          field_id: string
          entity_id: string
          value: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          field_id?: string
          entity_id?: string
          value?: string
          created_at?: string
          updated_at?: string
        }
      }
      crm_ab_tests: {
        Row: {
          id: string
          organization_id: string
          name: string
          component: string
          variants: Json
          traffic_split: Json
          goal_metric: string
          status: 'draft' | 'running' | 'paused' | 'completed'
          start_date: string | null
          end_date: string | null
          winner_variant: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          component: string
          variants?: Json
          traffic_split?: Json
          goal_metric: string
          status?: 'draft' | 'running' | 'paused' | 'completed'
          start_date?: string | null
          end_date?: string | null
          winner_variant?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          component?: string
          variants?: Json
          traffic_split?: Json
          goal_metric?: string
          status?: 'draft' | 'running' | 'paused' | 'completed'
          start_date?: string | null
          end_date?: string | null
          winner_variant?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      crm_ab_test_results: {
        Row: {
          id: string
          test_id: string
          user_id: string | null
          session_id: string
          variant: string
          event_type: string
          event_data: Json
          created_at: string
        }
        Insert: {
          id?: string
          test_id: string
          user_id?: string | null
          session_id: string
          variant: string
          event_type: string
          event_data?: Json
          created_at?: string
        }
        Update: {
          id?: string
          test_id?: string
          user_id?: string | null
          session_id?: string
          variant?: string
          event_type?: string
          event_data?: Json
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
      audit_logs: {
        Row: {
          id: string
          organization_id: string
          user_id: string | null
          action: string
          entity_type: string
          entity_id: string | null
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          user_id?: string | null
          action: string
          entity_type: string
          entity_id?: string | null
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string | null
          action?: string
          entity_type?: string
          entity_id?: string | null
          metadata?: Json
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
      get_conversation_volume: {
        Args: { org_id: string; start_date: string; end_date: string }
        Returns: { date: string; channel_type: string; count: number }[]
      }
      get_agent_performance: {
        Args: { org_id: string; start_date: string; end_date: string }
        Returns: {
          agent_id: string
          full_name: string
          conversations_handled: number
          avg_first_response_minutes: number | null
          avg_resolution_minutes: number | null
          sla_met_rate: number | null
        }[]
      }
      get_pipeline_metrics: {
        Args: { org_id: string; pipeline_id: string; start_date: string; end_date: string }
        Returns: {
          stage_id: string
          stage_name: string
          stage_color: string
          deal_count: number
          total_value: number
          won_count: number
          lost_count: number
          conversion_rate: number | null
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
  }
}
