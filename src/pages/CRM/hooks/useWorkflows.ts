import { useState, useCallback } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import type { Workflow, WorkflowAction, WorkflowLog } from '../types';

export function useWorkflows() {
  const { profile } = useAuth();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [logs, setLogs] = useState<WorkflowLog[]>([]);
  const [loading, setLoading] = useState(false);

  const loadWorkflows = useCallback(async (pipelineId?: string) => {
    if (!profile?.organization_id) return;

    setLoading(true);

    let query = supabase
      .from('crm_workflows')
      .select(`
        *,
        actions:crm_workflow_actions(*)
      `)
      .eq('organization_id', profile.organization_id)
      .order('execution_order', { ascending: true });

    if (pipelineId) {
      query = query.eq('pipeline_id', pipelineId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading workflows:', error);
    } else {
      setWorkflows(data || []);
    }

    setLoading(false);
  }, [profile?.organization_id]);

  const createWorkflow = async (workflowData: Partial<Workflow>) => {
    if (!profile?.organization_id) return null;

    const { data, error } = await supabase
      .from('crm_workflows')
      .insert({
        organization_id: profile.organization_id,
        pipeline_id: workflowData.pipeline_id,
        name: workflowData.name || 'Nova Automacao',
        description: workflowData.description || '',
        trigger_type: workflowData.trigger_type || 'deal_created',
        trigger_config: workflowData.trigger_config || {},
        is_active: false,
        execution_order: workflows.length,
        created_by: profile.id
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating workflow:', error);
      return null;
    }

    setWorkflows(prev => [...prev, { ...data, actions: [] }]);
    return data;
  };

  const updateWorkflow = async (workflowId: string, updates: Partial<Workflow>) => {
    const { data, error } = await supabase
      .from('crm_workflows')
      .update(updates)
      .eq('id', workflowId)
      .select()
      .single();

    if (error) {
      console.error('Error updating workflow:', error);
      return null;
    }

    setWorkflows(prev => prev.map(w => w.id === workflowId ? { ...w, ...data } : w));
    return data;
  };

  const deleteWorkflow = async (workflowId: string) => {
    const { error } = await supabase
      .from('crm_workflows')
      .delete()
      .eq('id', workflowId);

    if (error) {
      console.error('Error deleting workflow:', error);
      return false;
    }

    setWorkflows(prev => prev.filter(w => w.id !== workflowId));
    return true;
  };

  const toggleWorkflow = async (workflowId: string, isActive: boolean) => {
    return updateWorkflow(workflowId, { is_active: isActive });
  };

  const addAction = async (workflowId: string, actionData: Partial<WorkflowAction>) => {
    const workflow = workflows.find(w => w.id === workflowId);
    const position = workflow?.actions?.length || 0;

    const { data, error } = await supabase
      .from('crm_workflow_actions')
      .insert({
        workflow_id: workflowId,
        action_type: actionData.action_type || 'create_activity',
        action_config: actionData.action_config || {},
        position,
        is_active: true
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding action:', error);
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

  const updateAction = async (actionId: string, updates: Partial<WorkflowAction>) => {
    const { data, error } = await supabase
      .from('crm_workflow_actions')
      .update(updates)
      .eq('id', actionId)
      .select()
      .single();

    if (error) {
      console.error('Error updating action:', error);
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
      .from('crm_workflow_actions')
      .delete()
      .eq('id', actionId);

    if (error) {
      console.error('Error deleting action:', error);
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

  const loadLogs = useCallback(async (workflowId?: string, dealId?: string) => {
    let query = supabase
      .from('crm_workflow_logs')
      .select('*')
      .order('executed_at', { ascending: false })
      .limit(100);

    if (workflowId) {
      query = query.eq('workflow_id', workflowId);
    }
    if (dealId) {
      query = query.eq('deal_id', dealId);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading workflow logs:', error);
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
