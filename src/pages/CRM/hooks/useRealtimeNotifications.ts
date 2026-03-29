import { useEffect, useCallback, useRef } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import { useNotifications } from '../../../contexts/NotificationContext';
import type { Deal, Activity } from '../types';

type RealtimeEvent = 'INSERT' | 'UPDATE' | 'DELETE';

interface RealtimePayload<T> {
  eventType: RealtimeEvent;
  new: T;
  old: T;
}

export function useRealtimeNotifications() {
  const { profile } = useAuth();
  const { addNotification } = useNotifications();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const handleDealChange = useCallback((payload: RealtimePayload<Deal>) => {
    const { eventType, new: newDeal, old: oldDeal } = payload;

    switch (eventType) {
      case 'INSERT':
        addNotification({
          title: 'Novo Negocio',
          message: `${newDeal.name} foi criado`,
          type: 'info'
        });
        break;

      case 'UPDATE':
        if (oldDeal.stage_id !== newDeal.stage_id) {
          addNotification({
            title: 'Negocio Movido',
            message: `${newDeal.name} foi movido para outro estagio`,
            type: 'info'
          });
        }
        if (oldDeal.status !== newDeal.status) {
          if (newDeal.status === 'won') {
            addNotification({
              title: 'Negocio Ganho!',
              message: `${newDeal.name} foi marcado como ganho`,
              type: 'success'
            });
          } else if (newDeal.status === 'lost') {
            addNotification({
              title: 'Negocio Perdido',
              message: `${newDeal.name} foi marcado como perdido`,
              type: 'warning'
            });
          }
        }
        break;

      case 'DELETE':
        addNotification({
          title: 'Negocio Removido',
          message: `Um negocio foi removido`,
          type: 'warning'
        });
        break;
    }
  }, [addNotification]);

  const handleActivityChange = useCallback((payload: RealtimePayload<Activity>) => {
    const { eventType, new: newActivity } = payload;

    if (eventType === 'INSERT') {
      addNotification({
        title: 'Nova Atividade',
        message: `${newActivity.title} foi criada`,
        type: 'info'
      });
    } else if (eventType === 'UPDATE' && newActivity.is_completed) {
      addNotification({
        title: 'Atividade Concluida',
        message: `${newActivity.title} foi marcada como concluida`,
        type: 'success'
      });
    }
  }, [addNotification]);

  const subscribe = useCallback(() => {
    if (!profile?.organization_id) return;

    if (channelRef.current) {
      channelRef.current.unsubscribe();
    }

    const channel = supabase.channel('crm-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crm_deals',
          filter: `organization_id=eq.${profile.organization_id}`
        },
        (payload) => handleDealChange(payload as unknown as RealtimePayload<Deal>)
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'crm_activities',
          filter: `organization_id=eq.${profile.organization_id}`
        },
        (payload) => handleActivityChange(payload as unknown as RealtimePayload<Activity>)
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Realtime subscribed for CRM');
        }
      });

    channelRef.current = channel;
  }, [profile?.organization_id, handleDealChange, handleActivityChange]);

  const unsubscribe = useCallback(() => {
    if (channelRef.current) {
      channelRef.current.unsubscribe();
      channelRef.current = null;
    }
  }, []);

  useEffect(() => {
    subscribe();
    return () => unsubscribe();
  }, [subscribe, unsubscribe]);

  return { subscribe, unsubscribe };
}
