import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export interface CannedResponse {
  id: string
  organization_id: string
  title: string
  shortcut: string
  body: string
  category: string | null
  created_at: string
  updated_at: string
}

export function useCannedResponses(search?: string) {
  return useQuery({
    queryKey: ['canned-responses', search],
    queryFn: async () => {
      let query = supabase
        .from('canned_responses')
        .select('*')
        .order('title', { ascending: true })

      if (search) {
        query = query.or(`title.ilike.%${search}%,shortcut.ilike.%${search}%,body.ilike.%${search}%`)
      }

      const { data, error } = await query
      if (error) throw error
      return (data ?? []) as CannedResponse[]
    },
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreateCannedResponse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: Omit<CannedResponse, 'id' | 'organization_id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase.from('canned_responses').insert(input).select().single()
      if (error) throw error
      return data as CannedResponse
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['canned-responses'] }),
  })
}

export function useUpdateCannedResponse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CannedResponse> & { id: string }) => {
      const { data, error } = await supabase
        .from('canned_responses')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as CannedResponse
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['canned-responses'] }),
  })
}

export function useDeleteCannedResponse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('canned_responses').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['canned-responses'] }),
  })
}
