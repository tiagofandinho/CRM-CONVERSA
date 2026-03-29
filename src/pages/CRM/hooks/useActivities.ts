import { useState, useCallback } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import type { Activity } from '../types';

export function useActivities() {
  const { profile } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);

  const loadActivities = useCallback(async (filters?: { dealId?: string; contactId?: string; companyId?: string }) => {
    if (!profile?.organization_id) return;

    setLoading(true);

    let query = supabase
      .from('crm_activities')
      .select(`
        *,
        owner:profiles(id, full_name)
      `)
      .eq('organization_id', profile.organization_id)
      .order('due_date', { ascending: true, nullsFirst: false });

    if (filters?.dealId) {
      query = query.eq('deal_id', filters.dealId);
    }
    if (filters?.contactId) {
      query = query.eq('contact_id', filters.contactId);
    }
    if (filters?.companyId) {
      query = query.eq('company_id', filters.companyId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading activities:', error);
    } else {
      setActivities(data || []);
    }

    setLoading(false);
  }, [profile?.organization_id]);

  const createActivity = async (activityData: Partial<Activity>) => {
    if (!profile?.organization_id) return null;

    const { data, error } = await supabase
      .from('crm_activities')
      .insert({
        organization_id: profile.organization_id,
        deal_id: activityData.deal_id,
        contact_id: activityData.contact_id,
        company_id: activityData.company_id,
        type: activityData.type || 'task',
        title: activityData.title || '',
        description: activityData.description || '',
        due_date: activityData.due_date,
        owner_id: activityData.owner_id || profile.id,
        is_completed: false
      })
      .select(`
        *,
        owner:profiles(id, full_name)
      `)
      .single();

    if (error) {
      console.error('Error creating activity:', error);
      return null;
    }

    setActivities(prev => [...prev, data]);
    return data;
  };

  const updateActivity = async (activityId: string, updates: Partial<Activity>) => {
    const { data, error } = await supabase
      .from('crm_activities')
      .update(updates)
      .eq('id', activityId)
      .select(`
        *,
        owner:profiles(id, full_name)
      `)
      .single();

    if (error) {
      console.error('Error updating activity:', error);
      return null;
    }

    setActivities(prev => prev.map(a => a.id === activityId ? data : a));
    return data;
  };

  const completeActivity = async (activityId: string) => {
    return updateActivity(activityId, {
      is_completed: true,
      completed_at: new Date().toISOString()
    });
  };

  const deleteActivity = async (activityId: string) => {
    const { error } = await supabase
      .from('crm_activities')
      .delete()
      .eq('id', activityId);

    if (error) {
      console.error('Error deleting activity:', error);
      return false;
    }

    setActivities(prev => prev.filter(a => a.id !== activityId));
    return true;
  };

  return {
    activities,
    loading,
    loadActivities,
    createActivity,
    updateActivity,
    completeActivity,
    deleteActivity
  };
}
