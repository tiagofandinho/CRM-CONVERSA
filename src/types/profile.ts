export type UserRole = 'admin' | 'manager' | 'agent' | 'viewer'

export interface Profile {
  id: string
  organization_id: string
  user_id: string
  full_name: string
  email: string
  avatar_url: string | null
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string
}
