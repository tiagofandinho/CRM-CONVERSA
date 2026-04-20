import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'
import type { Deal, CreateDealInput, MoveDealInput, Pipeline, PipelineStage } from '../types/deal'

export function usePipelines() {
  return useQuery({
    queryKey: ['pipelines'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pipelines')
        .select('*, pipeline_stages(*)')
        .order('created_at', { ascending: true })
      if (error) throw error
      return data as (Pipeline & { pipeline_stages: PipelineStage[] })[]
    },
    staleTime: 1000 * 60 * 5,
  })
}

export function useDeals(pipelineId: string | null) {
  return useQuery({
    queryKey: ['deals', pipelineId],
    queryFn: async () => {
      if (!pipelineId) return []
      const { data, error } = await supabase
        .from('deals')
        .select('*')
        .eq('pipeline_id', pipelineId)
        .eq('is_deleted', false)
        .order('stage_order', { ascending: true })
      if (error) throw error
      return (data ?? []) as Deal[]
    },
    enabled: !!pipelineId,
    staleTime: 1000 * 60 * 2,
  })
}

export function useDeal(id: string | null) {
  return useQuery({
    queryKey: ['deal', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('deals')
        .select('*')
        .eq('id', id!)
        .single()
      if (error) throw error
      return data as Deal
    },
    enabled: !!id,
  })
}

export function useCreateDeal() {
  const queryClient = useQueryClient()
  const { organization } = useAuthStore()
  return useMutation({
    mutationFn: async (input: CreateDealInput) => {
      const { data, error } = await supabase
        .from('deals')
        .insert({
          ...input,
          organization_id: organization!.id,
          currency: 'BRL',
          stage_order: 0,
          tags: input.tags ?? [],
          custom_fields: input.custom_fields ?? {},
          is_deleted: false,
        } as any)
        .select()
        .single()
      if (error) throw error
      return data as Deal
    },
    onSuccess: (data) => queryClient.invalidateQueries({ queryKey: ['deals', data.pipeline_id] }),
  })
}

export function useUpdateDeal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Deal> & { id: string }) => {
      const { data, error } = await supabase
        .from('deals')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Deal
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['deals', data.pipeline_id] })
      queryClient.setQueryData(['deal', data.id], data)
    },
  })
}

export function useMoveDeal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ dealId, stageId, order }: MoveDealInput) => {
      const { data, error } = await supabase
        .from('deals')
        .update({ stage_id: stageId, stage_order: order, updated_at: new Date().toISOString() })
        .eq('id', dealId)
        .select()
        .single()
      if (error) throw error
      return data as Deal
    },
    onMutate: async ({ dealId, stageId, order }) => {
      // Atualização otimista
      await queryClient.cancelQueries({ queryKey: ['deals'] })
      const previousDeals = queryClient.getQueriesData({ queryKey: ['deals'] })

      queryClient.setQueriesData({ queryKey: ['deals'] }, (old: Deal[] | undefined) => {
        if (!old) return old
        return old.map((d) =>
          d.id === dealId ? { ...d, stage_id: stageId, stage_order: order } : d
        )
      })

      return { previousDeals }
    },
    onError: (_err, _vars, context) => {
      // Reverter em caso de erro
      context?.previousDeals?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data)
      })
    },
    onSettled: (data) => {
      if (data) queryClient.invalidateQueries({ queryKey: ['deals', data.pipeline_id] })
    },
  })
}

export function useCloseDeal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      outcome,
      outcomeReason,
      stageId,
    }: {
      id: string
      outcome: 'won' | 'lost'
      outcomeReason?: string
      stageId: string
    }) => {
      const { data, error } = await supabase
        .from('deals')
        .update({
          outcome,
          outcome_reason: outcomeReason ?? null,
          stage_id: stageId,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Deal
    },
    onSuccess: (data) => queryClient.invalidateQueries({ queryKey: ['deals', data.pipeline_id] }),
  })
}

export function useDeleteDeal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('deals')
        .update({ is_deleted: true, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['deals'] }),
  })
}
