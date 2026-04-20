import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Automation, CreateAutomationInput } from '../types/automation'

export function useAutomations() {
  return useQuery({
    queryKey: ['automations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('automations')
        .select('*')
        .order('execution_order', { ascending: true })
      if (error) throw error
      return (data ?? []) as Automation[]
    },
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreateAutomation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreateAutomationInput) => {
      const { data: existing } = await supabase
        .from('automations')
        .select('execution_order')
        .order('execution_order', { ascending: false })
        .limit(1)
        .single()

      const { data, error } = await supabase
        .from('automations')
        .insert({
          ...input,
          is_active: input.is_active ?? true,
          execution_order: (existing?.execution_order ?? 0) + 1,
        })
        .select()
        .single()
      if (error) throw error
      return data as Automation
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['automations'] }),
  })
}

export function useUpdateAutomation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Automation> & { id: string }) => {
      const { data, error } = await supabase
        .from('automations')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Automation
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['automations'] }),
  })
}

export function useToggleAutomation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const { error } = await supabase
        .from('automations')
        .update({ is_active: isActive, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['automations'] }),
  })
}

export function useDeleteAutomation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('automations').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['automations'] }),
  })
}
