import { useState, useCallback } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import type { CannedResponse } from '../types';

export function useCannedResponses() {
  const { profile } = useAuth();
  const [responses, setResponses] = useState<CannedResponse[]>([]);
  const [loading, setLoading] = useState(false);

  const loadResponses = useCallback(async (category?: string) => {
    if (!profile?.organization_id) return;

    setLoading(true);

    let query = supabase
      .from('service_canned_responses')
      .select('*')
      .eq('organization_id', profile.organization_id)
      .eq('is_active', true)
      .order('usage_count', { ascending: false });

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading canned responses:', error);
    } else {
      setResponses(data || []);
    }

    setLoading(false);
  }, [profile?.organization_id]);

  const createResponse = async (responseData: Partial<CannedResponse>) => {
    if (!profile?.organization_id) return null;

    const { data, error } = await supabase
      .from('service_canned_responses')
      .insert({
        organization_id: profile.organization_id,
        name: responseData.name || 'Nova Resposta',
        shortcut: responseData.shortcut || '',
        content: responseData.content || '',
        category: responseData.category || 'general',
        channels: responseData.channels || [],
        variables: responseData.variables || [],
        is_active: true,
        usage_count: 0,
        created_by: profile.id
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating canned response:', error);
      return null;
    }

    setResponses(prev => [...prev, data]);
    return data;
  };

  const updateResponse = async (responseId: string, updates: Partial<CannedResponse>) => {
    const { data, error } = await supabase
      .from('service_canned_responses')
      .update(updates)
      .eq('id', responseId)
      .select()
      .single();

    if (error) {
      console.error('Error updating canned response:', error);
      return null;
    }

    setResponses(prev => prev.map(r => r.id === responseId ? data : r));
    return data;
  };

  const deleteResponse = async (responseId: string) => {
    const { error } = await supabase
      .from('service_canned_responses')
      .update({ is_active: false })
      .eq('id', responseId);

    if (error) {
      console.error('Error deleting canned response:', error);
      return false;
    }

    setResponses(prev => prev.filter(r => r.id !== responseId));
    return true;
  };

  const incrementUsage = async (responseId: string) => {
    const response = responses.find(r => r.id === responseId);
    if (!response) return;

    await supabase
      .from('service_canned_responses')
      .update({ usage_count: response.usage_count + 1 })
      .eq('id', responseId);

    setResponses(prev => prev.map(r =>
      r.id === responseId ? { ...r, usage_count: r.usage_count + 1 } : r
    ));
  };

  const searchByShortcut = (shortcut: string): CannedResponse | undefined => {
    return responses.find(r =>
      r.shortcut.toLowerCase() === shortcut.toLowerCase()
    );
  };

  const getByCategory = (category: string): CannedResponse[] => {
    return responses.filter(r => r.category === category);
  };

  return {
    responses,
    loading,
    loadResponses,
    createResponse,
    updateResponse,
    deleteResponse,
    incrementUsage,
    searchByShortcut,
    getByCategory
  };
}
