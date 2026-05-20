import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'
import type { Conversation, Message, InboxFilters } from '../types/conversation'

async function fetchConversations(filters: InboxFilters, currentUserId: string | undefined, cursor?: string) {
  let query = supabase
    .from('conversations')
    .select('*, contacts(id, full_name, phone, avatar_url), channels(id, name, type)', { count: 'estimated' })
    .limit(filters.limit ?? 40)

  if (filters.channel && filters.channel !== 'all') {
    query = query.eq('channel_type', filters.channel)
  }

  if (filters.status === 'mine') {
    query = query.eq('assigned_to', currentUserId).neq('status', 'closed')
  } else if (filters.status && filters.status !== 'all') {
    query = query.eq('status', filters.status)
  } else if (filters.status !== 'all') {
    query = query.neq('status', 'closed')
  }

  if (filters.assignee) query = query.eq('assigned_to', filters.assignee)

  if (filters.sortBy === 'oldest') {
    query = query.order('last_message_at', { ascending: true })
  } else if (filters.sortBy === 'sla_urgency') {
    query = query.order('sla_first_response_due', { ascending: true, nullsFirst: false })
  } else {
    query = query.order('last_message_at', { ascending: false })
  }

  if (cursor) query = query.lt('last_message_at', cursor)

  const { data, error, count } = await query
  if (error) throw error

  return {
    conversations: (data ?? []) as Conversation[],
    nextCursor: data?.length === (filters.limit ?? 40) ? data[data.length - 1]?.last_message_at : undefined,
    total: count ?? 0,
  }
}

export function useConversations(filters: InboxFilters = {}) {
  const currentUserId = useAuthStore((s) => s.session?.user.id)
  return useInfiniteQuery({
    queryKey: ['conversations', filters, currentUserId],
    queryFn: ({ pageParam }) => fetchConversations(filters, currentUserId, pageParam as string | undefined),
    getNextPageParam: (last) => last.nextCursor,
    initialPageParam: undefined as string | undefined,
    staleTime: 30_000,
  })
}

export function useConversation(id: string | null) {
  return useQuery({
    queryKey: ['conversation', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('conversations')
        .select('*, contacts(id, full_name, email, phone, avatar_url, tags), channels(id, name, type)')
        .eq('id', id!)
        .single()
      if (error) throw error
      return data as Conversation
    },
    enabled: !!id,
    staleTime: 30_000,
  })
}

export function useMessages(conversationId: string | null) {
  return useQuery({
    queryKey: ['messages', conversationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId!)
        .order('created_at', { ascending: true })
      if (error) throw error
      return (data ?? []) as Message[]
    },
    enabled: !!conversationId,
    staleTime: 10_000,
  })
}

export function useAssignConversation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ conversationId, agentId }: { conversationId: string; agentId: string | null }) => {
      const { error } = await supabase
        .from('conversations')
        .update({ assigned_to: agentId, updated_at: new Date().toISOString() })
        .eq('id', conversationId)
      if (error) throw error
    },
    onSuccess: (_data, { conversationId }) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
      queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] })
    },
  })
}

export function useUpdateConversationStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      conversationId,
      status,
    }: {
      conversationId: string
      status: 'open' | 'pending' | 'closed'
    }) => {
      const { error } = await supabase
        .from('conversations')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', conversationId)
      if (error) throw error
    },
    onSuccess: (_data, { conversationId }) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
      queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] })
    },
  })
}

export function useSendMessage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      conversationId,
      text,
      isInternalNote = false,
      attachmentUrls,
    }: {
      conversationId: string
      text: string
      isInternalNote?: boolean
      attachmentUrls?: string[]
    }) => {
      const { data, error } = await supabase.functions.invoke('send-message', {
        body: { conversationId, text, isInternalNote, attachmentUrls },
      })
      if (error) throw error
      return data
    },
    onMutate: async ({ conversationId, text, isInternalNote }) => {
      // Atualização otimista: adicionar mensagem imediatamente na lista
      await queryClient.cancelQueries({ queryKey: ['messages', conversationId] })
      const previous = queryClient.getQueryData(['messages', conversationId])

      queryClient.setQueryData(['messages', conversationId], (old: Message[] | undefined) => {
        const optimistic: Message = {
          id: `optimistic-${Date.now()}`,
          conversation_id: conversationId,
          organization_id: '',
          sender_type: 'agent',
          sender_id: null,
          content: text,
          content_type: 'text',
          attachments: [],
          is_internal_note: isInternalNote ?? false,
          channel_message_id: null,
          delivered_at: null,
          read_at: null,
          created_at: new Date().toISOString(),
        }
        return [...(old ?? []), optimistic]
      })

      return { previous }
    },
    onError: (_err, { conversationId }, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['messages', conversationId], context.previous)
      }
    },
    onSettled: (_data, _err, { conversationId }) => {
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] })
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
  })
}
