import { useState, useCallback } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import type { CustomField, CustomFieldValue } from '../types';

export function useCustomFields() {
  const { profile } = useAuth();
  const [fields, setFields] = useState<CustomField[]>([]);
  const [values, setValues] = useState<Record<string, CustomFieldValue[]>>({});
  const [loading, setLoading] = useState(false);

  const loadFields = useCallback(async (entityType?: 'deal' | 'contact' | 'company') => {
    if (!profile?.organization_id) return;

    setLoading(true);

    let query = supabase
      .from('crm_custom_fields')
      .select('*')
      .eq('organization_id', profile.organization_id)
      .eq('is_active', true)
      .order('position', { ascending: true });

    if (entityType) {
      query = query.eq('entity_type', entityType);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading custom fields:', error);
    } else {
      setFields(data || []);
    }

    setLoading(false);
  }, [profile?.organization_id]);

  const loadValues = useCallback(async (entityId: string) => {
    const { data, error } = await supabase
      .from('crm_custom_field_values')
      .select('*')
      .eq('entity_id', entityId);

    if (error) {
      console.error('Error loading field values:', error);
    } else {
      setValues(prev => ({ ...prev, [entityId]: data || [] }));
    }
  }, []);

  const createField = async (fieldData: Partial<CustomField>) => {
    if (!profile?.organization_id) return null;

    const fieldKey = fieldData.name?.toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_]/g, '') || `field_${Date.now()}`;

    const { data, error } = await supabase
      .from('crm_custom_fields')
      .insert({
        organization_id: profile.organization_id,
        entity_type: fieldData.entity_type || 'deal',
        name: fieldData.name || 'Novo Campo',
        field_key: fieldKey,
        field_type: fieldData.field_type || 'text',
        options: fieldData.options || [],
        is_required: fieldData.is_required || false,
        default_value: fieldData.default_value || '',
        position: fields.filter(f => f.entity_type === fieldData.entity_type).length,
        is_active: true
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating custom field:', error);
      return null;
    }

    setFields(prev => [...prev, data]);
    return data;
  };

  const updateField = async (fieldId: string, updates: Partial<CustomField>) => {
    const { data, error } = await supabase
      .from('crm_custom_fields')
      .update(updates)
      .eq('id', fieldId)
      .select()
      .single();

    if (error) {
      console.error('Error updating custom field:', error);
      return null;
    }

    setFields(prev => prev.map(f => f.id === fieldId ? data : f));
    return data;
  };

  const deleteField = async (fieldId: string) => {
    const { error } = await supabase
      .from('crm_custom_fields')
      .update({ is_active: false })
      .eq('id', fieldId);

    if (error) {
      console.error('Error deleting custom field:', error);
      return false;
    }

    setFields(prev => prev.filter(f => f.id !== fieldId));
    return true;
  };

  const setValue = async (fieldId: string, entityId: string, value: string) => {
    const { data, error } = await supabase
      .from('crm_custom_field_values')
      .upsert({
        field_id: fieldId,
        entity_id: entityId,
        value
      }, { onConflict: 'field_id,entity_id' })
      .select()
      .single();

    if (error) {
      console.error('Error setting field value:', error);
      return null;
    }

    setValues(prev => ({
      ...prev,
      [entityId]: [
        ...(prev[entityId]?.filter(v => v.field_id !== fieldId) || []),
        data
      ]
    }));

    return data;
  };

  const getEntityValues = (entityId: string): Record<string, string> => {
    const entityValues = values[entityId] || [];
    return entityValues.reduce((acc, v) => {
      acc[v.field_id] = v.value;
      return acc;
    }, {} as Record<string, string>);
  };

  return {
    fields,
    values,
    loading,
    loadFields,
    loadValues,
    createField,
    updateField,
    deleteField,
    setValue,
    getEntityValues
  };
}
