import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export type FieldEntityType = 'contact' | 'company' | 'deal'
export type FieldType = 'text' | 'number' | 'date' | 'boolean' | 'select' | 'multi_select'

export interface CustomField {
  id: string
  organization_id: string
  entity_type: FieldEntityType
  name: string
  label: string
  field_type: FieldType
  options: string[] | null
  is_required: boolean
  display_order: number
  created_at: string
}

export interface CustomFieldValue {
  id: string
  organization_id: string
  custom_field_id: string
  entity_id: string
  value: unknown
  created_at: string
  updated_at: string
}

export function useCustomFields(entityType?: FieldEntityType) {
  return useQuery({
    queryKey: ['custom_fields', entityType],
    queryFn: async () => {
      let query = supabase
        .from('custom_fields')
        .select('*')
        .order('display_order', { ascending: true })

      if (entityType) {
        query = query.eq('entity_type', entityType)
      }

      const { data, error } = await query
      if (error) throw error
      return (data ?? []) as CustomField[]
    },
    staleTime: 5 * 60_000,
  })
}

export function useCustomFieldValues(entityId: string) {
  return useQuery({
    queryKey: ['custom_field_values', entityId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('custom_field_values')
        .select('*, custom_fields(*)')
        .eq('entity_id', entityId)
      if (error) throw error
      return (data ?? []) as (CustomFieldValue & { custom_fields: CustomField })[]
    },
    enabled: !!entityId,
  })
}

export function useCreateCustomField() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Omit<CustomField, 'id' | 'organization_id' | 'created_at'>) => {
      const { data: created, error } = await supabase
        .from('custom_fields')
        .insert(data)
        .select()
        .single()
      if (error) throw error
      return created
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['custom_fields'] }),
  })
}

export function useUpdateCustomField() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<CustomField> & { id: string }) => {
      const { data: updated, error } = await supabase
        .from('custom_fields')
        .update(data)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return updated
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['custom_fields'] }),
  })
}

export function useDeleteCustomField() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('custom_fields').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['custom_fields'] }),
  })
}

export function useUpsertCustomFieldValue() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      entityId,
      customFieldId,
      value,
    }: {
      entityId: string
      customFieldId: string
      value: unknown
    }) => {
      const { data, error } = await supabase
        .from('custom_field_values')
        .upsert(
          { entity_id: entityId, custom_field_id: customFieldId, value, updated_at: new Date().toISOString() },
          { onConflict: 'entity_id,custom_field_id' }
        )
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['custom_field_values', vars.entityId] })
    },
  })
}
