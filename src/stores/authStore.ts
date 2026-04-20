import { create } from 'zustand'
import type { Session } from '@supabase/supabase-js'
import type { Profile } from '../types/profile'
import type { Organization } from '../types/organization'

interface AuthStore {
  session: Session | null
  profile: Profile | null
  organization: Organization | null
  isLoading: boolean
  setSession: (session: Session | null) => void
  setProfile: (profile: Profile | null) => void
  setOrganization: (org: Organization | null) => void
  setIsLoading: (loading: boolean) => void
  reset: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  session: null,
  profile: null,
  organization: null,
  isLoading: true,
  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),
  setOrganization: (organization) => set({ organization }),
  setIsLoading: (isLoading) => set({ isLoading }),
  reset: () => set({ session: null, profile: null, organization: null, isLoading: false }),
}))
