import { useState, useCallback } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import type { ServiceWorkflow, ServiceWorkflowAction, ServiceWorkflowLog } from '../types';

export function useServiceWorkflows() {
  const { profile } = useAuth();
  const [workflows, setWorkflows] = useState<ServiceWorkflow[]>([]);
  const [logs, setLogs] = useState<ServiceWorkflowLog[]>([]);
  const [loading, setLoading] = useState(false);

  const loadWorkflows = useCallback(async () => {
    if (!profile?.organization_id) return;

    setLoading(true);

    const { data, error } = await supabase
      .from('service_workflows')
      .select(`
        *,
        actions:service_workflow_actions(*)
      `)
      .eq('organization_id', profile.organization_id)
      .order('priority', { ascending: false });

    if (error) {
      console.error('Error loading service workflows:', error);
    } else {
      setWorkflows(data || []);
    }

    setLoading(false);
  }, [profile?.organization_id]);

  const createWorkflow = async (workflowData: Partial<ServiceWorkflow>) => {
    if (!profile?.organization_id) return null;

    const { data, error } = await supabase
      .from('service_workflows')
      .insert({
        organization_id: profile.organization_id,
        name: workflowData.name || 'Nova Automacao',
        description: workflowData.description || '',
        trigger_type: workflowData.trigger_type || 'message_received',
        trigger_config: workflowData.trigger_config || {},
        conditions: workflowData.conditions || [],
        is_active: false,
        priority: workflows.length,
        channels: workflowData.channels || [],
        created_by: profile.id
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating service workflow:', error);
      return null;
    }

    setWorkflows(prev => [...prev, { ...data, actions: [] }]);
    return data;
  };

  const updateWorkflow = async (workflowId: string, updates: Partial<ServiceWorkflow>) => {
    const { data, error } = await supabase
      .from('service_workflows')
      .update(updates)
      .eq('id', workflowId)
      .select()
      .single();

    if (error) {
      console.error('Error updating service workflow:', error);
      return null;
    }

    setWorkflows(prev => prev.map(w => w.id === workflowId ? { ...w, ...data } : w));
    return data;
  };

  const deleteWorkflow = async (workflowId: string) => {
    const { error } = await supabase
      .from('service_workflows')
      .delete()
      .eq('id', workflowId);

    if (error) {
      console.error('Error deleting service workflow:', error);
      return false;
    }

    setWorkflows(prev => prev.filter(w => w.id !== workflowId));
    return true;
  };

  const toggleWorkflow = async (workflowId: string, isActive: boolean) => {
    return updateWorkflow(workflowId, { is_active: isActive });
  };

  const addAction = async (workflowId: string, actionData: Partial<ServiceWorkflowAction>) => {
    const workflow = workflows.find(w => w.id === workflowId);
    const position = workflow?.actions?.length || 0;

    const { data, error } = await supabase
      .from('service_workflow_actions')
      .insert({
        workflow_id: workflowId,
        action_type: actionData.action_type || 'send_message',
        action_config: actionData.action_config || {},
        position,
        is_active: true
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding service action:', error);
      return null;
    }

    setWorkflows(prev => prev.map(w => {
      if (w.id === workflowId) {
        return { ...w, actions: [...(w.actions || []), data] };
      }
      return w;
    }));

    return data;
  };

  const updateAction = async (actionId: string, updates: Partial<ServiceWorkflowAction>) => {
    const { data, error } = await supabase
      .from('service_workflow_actions')
      .update(updates)
      .eq('id', actionId)
      .select()
      .single();

    if (error) {
      console.error('Error updating service action:', error);
      return null;
    }

    setWorkflows(prev => prev.map(w => ({
      ...w,
      actions: w.actions?.map(a => a.id === actionId ? data : a)
    })));

    return data;
  };

  const deleteAction = async (workflowId: string, actionId: string) => {
    const { error } = await supabase
      .from('service_workflow_actions')
      .delete()
      .eq('id', actionId);

    if (error) {
      console.error('Error deleting service action:', error);
      return false;
    }

    setWorkflows(prev => prev.map(w => {
      if (w.id === workflowId) {
        return { ...w, actions: w.actions?.filter(a => a.id !== actionId) };
      }
      return w;
    }));

    return true;
  };

  const loadLogs = useCallback(async (workflowId?: string) => {
    let query = supabase
      .from('service_workflow_logs')
      .select('*')
      .order('executed_at', { ascending: false })
      .limit(100);

    if (workflowId) {
      query = query.eq('workflow_id', workflowId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading service workflow logs:', error);
    } else {
      setLogs(data || []);
    }
  }, []);

  return {
    workflows,
    logs,
    loading,
    loadWorkflows,
    createWorkflow,
    updateWorkflow,
    deleteWorkflow,
    toggleWorkflow,
    addAction,
    updateAction,
    deleteAction,
    loadLogs
  };
}
