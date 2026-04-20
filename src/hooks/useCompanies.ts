import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Company } from '../types'

interface CompanyFilters {
  search?: string
  industry?: string
  tags?: string[]
  limit?: number
}

async function fetchCompanies(filters: CompanyFilters, cursor?: string) {
  let query = supabase
    .from('companies')
    .select('*', { count: 'exact' })
    .eq('is_deleted', false)
    .order('name', { ascending: true })
    .limit(filters.limit ?? 50)

  if (filters.search) {
    query = query.ilike('name', `%${filters.search}%`)
  }
  if (filters.industry) {
    query = query.eq('industry', filters.industry)
  }
  if (filters.tags?.length) {
    query = query.overlaps('tags', filters.tags)
  }
  if (cursor) {
    query = query.gt('name', cursor)
  }

  const { data, error, count } = await query
  if (error) throw error

  return {
    companies: (data ?? []) as Company[],
    nextCursor: data?.length === (filters.limit ?? 50) ? data[data.length - 1]?.name : undefined,
    total: count ?? 0,
  }
}

export function useCompanies(filters: CompanyFilters = {}) {
  return useInfiniteQuery({
    queryKey: ['companies', filters],
    queryFn: ({ pageParam }) => fetchCompanies(filters, pageParam as string | undefined),
    getNextPageParam: (last) => last.nextCursor,
    initialPageParam: undefined as string | undefined,
    staleTime: 60_000,
  })
}

export function useCompany(id: string) {
  return useInfiniteQuery({
    queryKey: ['company', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('companies')
        .select('*, contacts(id, full_name, email, phone), deals(id, title, value, stage_id)')
        .eq('id', id)
        .single()
      if (error) throw error
      return data as Company
    },
    getNextPageParam: () => undefined,
    initialPageParam: undefined,
    enabled: !!id,
  })
}

export function useCreateCompany() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<Company>) => {
      const { data: created, error } = await supabase
        .from('companies')
        .insert(data)
        .select()
        .single()
      if (error) throw error
      return created
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['companies'] }),
  })
}

export function useUpdateCompany() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Company> & { id: string }) => {
      const { data: updated, error } = await supabase
        .from('companies')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return updated
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['companies'] })
      queryClient.invalidateQueries({ queryKey: ['company', vars.id] })
    },
  })
}

export function useDeleteCompany() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('companies')
        .update({ is_deleted: true, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['companies'] }),
  })
}
