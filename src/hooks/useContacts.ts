import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'
import type { Contact, CreateContactInput, ContactFilters } from '../types/contact'

async function fetchContacts(filters: ContactFilters, cursor?: string) {
  let query = supabase
    .from('contacts')
    .select('*', { count: 'estimated' })
    .order('created_at', { ascending: false })
    .limit(filters.limit ?? 50)

  if (filters.search) {
    query = query.or(
      `full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`
    )
  }
  if (filters.company_id) query = query.eq('company_id', filters.company_id)
  if (filters.tags?.length) query = query.overlaps('tags', filters.tags)
  if (cursor) query = query.lt('created_at', cursor)

  const { data, error, count } = await query
  if (error) throw error

  return {
    contacts: (data ?? []) as Contact[],
    nextCursor: data?.length === (filters.limit ?? 50) ? data[data.length - 1]?.created_at : undefined,
    total: count ?? 0,
  }
}

export function useContacts(filters: ContactFilters = {}) {
  return useInfiniteQuery({
    queryKey: ['contacts', filters],
    queryFn: ({ pageParam }) => fetchContacts(filters, pageParam as string | undefined),
    getNextPageParam: (last) => last.nextCursor,
    initialPageParam: undefined as string | undefined,
    staleTime: 1000 * 60 * 2,
  })
}

export function useContact(id: string | null) {
  return useQuery({
    queryKey: ['contact', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .eq('id', id!)
        .single()
      if (error) throw error
      return data as Contact
    },
    enabled: !!id,
  })
}

export function useCreateContact() {
  const queryClient = useQueryClient()
  const { organization } = useAuthStore()
  return useMutation({
    mutationFn: async (input: CreateContactInput) => {
      const { data, error } = await supabase
        .from('contacts')
        .insert({
          full_name: input.full_name,
          email: input.email ?? null,
          phone: input.phone ?? null,
          organization_id: organization!.id,
          tags: input.tags ?? [],
          metadata: input.custom_fields ?? {},
        } as any)
        .select()
        .single()
      if (error) throw error
      return data as Contact
    },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: ['contacts'] })
      const optimistic: Contact = {
        id: `optimistic-${Date.now()}`,
        organization_id: organization!.id,
        full_name: input.full_name,
        email: input.email ?? null,
        phone: input.phone ?? null,
        tags: input.tags ?? [],
        custom_fields: input.custom_fields ?? {},
        is_deleted: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        company_id: input.company_id ?? null,
        attribution: null,
      }
      queryClient.setQueriesData({ queryKey: ['contacts'] }, (old: any) => {
        if (!old) return old
        return {
          ...old,
          pages: old.pages.map((page: any, i: number) =>
            i === 0 ? { ...page, contacts: [optimistic, ...page.contacts] } : page
          ),
        }
      })
      return { optimistic }
    },
    onSuccess: (newContact) => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
      queryClient.setQueryData(['contact', newContact.id], newContact)
    },
    onError: (_err, _input, ctx) => {
      if (ctx?.optimistic) queryClient.invalidateQueries({ queryKey: ['contacts'] })
    },
  })
}

export function useUpdateContact() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Contact> & { id: string }) => {
      const { data, error } = await supabase
        .from('contacts')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Contact
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
      queryClient.setQueryData(['contact', data.id], data)
    },
  })
}

export function useDeleteContact() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('contacts')
        .delete()
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contacts'] }),
  })
}

export function useMergeContacts() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      survivorId,
      duplicateId,
      fieldChoices,
    }: {
      survivorId: string
      duplicateId: string
      fieldChoices: Record<string, string>
    }) => {
      const { error } = await supabase.functions.invoke('merge-contacts', {
        body: { survivorId, duplicateId, fieldChoices },
      })
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contacts'] }),
  })
}
