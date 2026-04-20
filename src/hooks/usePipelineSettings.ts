import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Pipeline, PipelineStage } from '../types'

export function usePipelines() {
  return useQuery({
    queryKey: ['pipelines'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pipelines')
        .select('*, pipeline_stages(*)')
        .order('created_at', { ascending: true })
      if (error) throw error
      return (data ?? []) as (Pipeline & { pipeline_stages: PipelineStage[] })[]
    },
    staleTime: 5 * 60_000,
  })
}

export function useCreatePipeline() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (name: string) => {
      const { data, error } = await supabase
        .from('pipelines')
        .insert({ name, is_default: false })
        .select()
        .single()
      if (error) throw error
      return data as Pipeline
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pipelines'] }),
  })
}

export function useUpdatePipeline() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { data, error } = await supabase
        .from('pipelines')
        .update({ name })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Pipeline
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pipelines'] }),
  })
}

export function useDeletePipeline() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      // Server validates: no active deals in stages of this pipeline
      const { error } = await supabase.from('pipelines').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pipelines'] }),
  })
}

export function useCreateStage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Omit<PipelineStage, 'id'>) => {
      const { data: created, error } = await supabase
        .from('pipeline_stages')
        .insert(data)
        .select()
        .single()
      if (error) throw error
      return created as PipelineStage
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pipelines'] }),
  })
}

export function useUpdateStage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<PipelineStage> & { id: string }) => {
      const { data: updated, error } = await supabase
        .from('pipeline_stages')
        .update(data)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return updated as PipelineStage
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pipelines'] }),
  })
}

export function useDeleteStage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      // Server validates: no active deals in this stage
      const { error } = await supabase.from('pipeline_stages').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pipelines'] }),
  })
}

export function useReorderStages() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (stages: { id: string; order: number }[]) => {
      const updates = stages.map(({ id, order }) =>
        supabase.from('pipeline_stages').update({ order }).eq('id', id)
      )
      await Promise.all(updates)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pipelines'] }),
  })
}
