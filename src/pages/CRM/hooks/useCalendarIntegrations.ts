import { useState, useCallback } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import type { CalendarIntegration, CalendarEvent } from '../types';

export function useCalendarIntegrations() {
  const { profile } = useAuth();
  const [integrations, setIntegrations] = useState<CalendarIntegration[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);

  const loadIntegrations = useCallback(async () => {
    if (!profile?.id) return;

    setLoading(true);

    const { data, error } = await supabase
      .from('crm_calendar_integrations')
      .select('*')
      .eq('user_id', profile.id);

    if (error) {
      console.error('Error loading calendar integrations:', error);
    } else {
      setIntegrations(data || []);
    }

    setLoading(false);
  }, [profile?.id]);

  const loadEvents = useCallback(async (startDate?: Date, endDate?: Date) => {
    if (integrations.length === 0) return;

    const integrationIds = integrations.map(i => i.id);

    let query = supabase
      .from('crm_calendar_events')
      .select('*')
      .in('integration_id', integrationIds)
      .order('start_time', { ascending: true });

    if (startDate) {
      query = query.gte('start_time', startDate.toISOString());
    }
    if (endDate) {
      query = query.lte('end_time', endDate.toISOString());
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading calendar events:', error);
    } else {
      setEvents(data || []);
    }
  }, [integrations]);

  const connectCalendar = async (provider: 'google' | 'outlook' | 'apple') => {
    if (!profile?.id || !profile?.organization_id) return null;

    const existingIntegration = integrations.find(i => i.provider === provider);
    if (existingIntegration) {
      return existingIntegration;
    }

    const { data, error } = await supabase
      .from('crm_calendar_integrations')
      .insert({
        organization_id: profile.organization_id,
        user_id: profile.id,
        provider,
        sync_enabled: true,
        sync_direction: 'bidirectional'
      })
      .select()
      .single();

    if (error) {
      console.error('Error connecting calendar:', error);
      return null;
    }

    setIntegrations(prev => [...prev, data]);
    return data;
  };

  const disconnectCalendar = async (integrationId: string) => {
    const { error } = await supabase
      .from('crm_calendar_integrations')
      .delete()
      .eq('id', integrationId);

    if (error) {
      console.error('Error disconnecting calendar:', error);
      return false;
    }

    setIntegrations(prev => prev.filter(i => i.id !== integrationId));
    return true;
  };

  const updateIntegration = async (integrationId: string, updates: Partial<CalendarIntegration>) => {
    const { data, error } = await supabase
      .from('crm_calendar_integrations')
      .update(updates)
      .eq('id', integrationId)
      .select()
      .single();

    if (error) {
      console.error('Error updating integration:', error);
      return null;
    }

    setIntegrations(prev => prev.map(i => i.id === integrationId ? data : i));
    return data;
  };

  const createEvent = async (eventData: Partial<CalendarEvent>) => {
    if (!eventData.integration_id) return null;

    const externalId = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const { data, error } = await supabase
      .from('crm_calendar_events')
      .insert({
        integration_id: eventData.integration_id,
        external_id: externalId,
        activity_id: eventData.activity_id,
        deal_id: eventData.deal_id,
        title: eventData.title || 'Novo Evento',
        description: eventData.description || '',
        start_time: eventData.start_time,
        end_time: eventData.end_time,
        location: eventData.location || '',
        attendees: eventData.attendees || [],
        is_all_day: eventData.is_all_day || false,
        status: 'confirmed'
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating calendar event:', error);
      return null;
    }

    setEvents(prev => [...prev, data]);
    return data;
  };

  const updateEvent = async (eventId: string, updates: Partial<CalendarEvent>) => {
    const { data, error } = await supabase
      .from('crm_calendar_events')
      .update(updates)
      .eq('id', eventId)
      .select()
      .single();

    if (error) {
      console.error('Error updating calendar event:', error);
      return null;
    }

    setEvents(prev => prev.map(e => e.id === eventId ? data : e));
    return data;
  };

  const deleteEvent = async (eventId: string) => {
    const { error } = await supabase
      .from('crm_calendar_events')
      .delete()
      .eq('id', eventId);

    if (error) {
      console.error('Error deleting calendar event:', error);
      return false;
    }

    setEvents(prev => prev.filter(e => e.id !== eventId));
    return true;
  };

  const getIntegration = (provider: 'google' | 'outlook' | 'apple') => {
    return integrations.find(i => i.provider === provider);
  };

  return {
    integrations,
    events,
    loading,
    loadIntegrations,
    loadEvents,
    connectCalendar,
    disconnectCalendar,
    updateIntegration,
    createEvent,
    updateEvent,
    deleteEvent,
    getIntegration
  };
}
