import { useState, useEffect } from 'react';
import { Plus, Zap, RefreshCw, Filter } from 'lucide-react';
import { useWorkflows } from './hooks/useWorkflows';
import { useCRM } from './hooks/useCRM';
import { WorkflowList } from './components/WorkflowList';
import { WorkflowEditor } from './components/WorkflowEditor';
import type { Workflow, WorkflowAction } from './types';

export function CRMWorkflows() {
  const {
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
  } = useWorkflows();

  const { pipelines, stages } = useCRM();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);
  const [filterPipeline, setFilterPipeline] = useState<string>('');

  useEffect(() => {
    loadWorkflows(filterPipeline || undefined);
    loadLogs();
  }, [loadWorkflows, loadLogs, filterPipeline]);

  const handleEdit = (workflow: Workflow) => {
    setSelectedWorkflow(workflow);
    setIsEditorOpen(true);
  };

  const handleCreate = () => {
    setSelectedWorkflow(null);
    setIsEditorOpen(true);
  };

  const handleSave = async (workflowData: Partial<Workflow>, actions: Partial<WorkflowAction>[]) => {
    let workflow: Workflow | null = null;

    if (selectedWorkflow) {
      workflow = await updateWorkflow(selectedWorkflow.id, workflowData);

      if (workflow) {
        const existingActions = selectedWorkflow.actions || [];
        const newActionIds = actions.filter(a => a.id).map(a => a.id);

        for (const existing of existingActions) {
          if (!newActionIds.includes(existing.id)) {
            await deleteAction(workflow.id, existing.id);
          }
        }

        for (const action of actions) {
          if (action.id) {
            await updateAction(action.id, action);
          } else {
            await addAction(workflow.id, action);
          }
        }
      }
    } else {
      workflow = await createWorkflow(workflowData);

      if (workflow) {
        for (const action of actions) {
          await addAction(workflow.id, action);
        }
      }
    }

    await loadWorkflows(filterPipeline || undefined);
  };

  const handleToggle = async (workflowId: string, isActive: boolean) => {
    await toggleWorkflow(workflowId, isActive);
  };

  const handleDelete = async (workflowId: string) => {
    await deleteWorkflow(workflowId);
  };

  const filteredWorkflows = filterPipeline
    ? workflows.filter(w => w.pipeline_id === filterPipeline)
    : workflows;

  const activeCount = workflows.filter(w => w.is_active).length;

  if (loading && workflows.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Carregando automacoes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex-shrink-0 p-4 lg:p-6 border-b border-slate-200 bg-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
              <Zap className="text-amber-500" size={24} />
              Automacoes do CRM
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {workflows.length} {workflows.length === 1 ? 'automacao' : 'automacoes'} configuradas
              {activeCount > 0 && ` (${activeCount} ativas)`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-slate-400" />
              <select
                value={filterPipeline}
                onChange={(e) => setFilterPipeline(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              >
                <option value="">Todos os Pipelines</option>
                {pipelines.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => loadWorkflows(filterPipeline || undefined)}
              className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
              title="Atualizar"
            >
              <RefreshCw size={18} />
            </button>

            <button
              onClick={handleCreate}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus size={18} />
              Nova Automacao
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 lg:p-6">
        <WorkflowList
          workflows={filteredWorkflows}
          logs={logs}
          pipelines={pipelines}
          onToggle={handleToggle}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onCreate={handleCreate}
        />
      </div>

      {isEditorOpen && (
        <WorkflowEditor
          workflow={selectedWorkflow}
          pipelines={pipelines}
          stages={stages}
          onSave={handleSave}
          onClose={() => {
            setIsEditorOpen(false);
            setSelectedWorkflow(null);
          }}
        />
      )}
    </div>
  );
}
