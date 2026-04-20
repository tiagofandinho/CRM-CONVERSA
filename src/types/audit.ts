export interface AuditLog {
  id: string
  organization_id: string
  user_id: string
  action: string
  entity_type: string
  entity_id: string
  metadata: Record<string, unknown>
  ip_address: string | null
  created_at: string
}
