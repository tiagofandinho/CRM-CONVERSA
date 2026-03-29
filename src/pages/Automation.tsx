import { useState, useEffect } from 'react';
import { Plus, Play, Pause, Trash2, CreditCard as Edit2, Clock, Zap, MessageSquare, RefreshCw, MoreVertical, History, CheckCircle, XCircle, AlertCircle, Filter, ChevronRight } from 'lucide-react';
import { useServiceWorkflows } from './Service/hooks/useServiceWorkflows';
import { ServiceWorkflowEditor } from './Service/components/ServiceWorkflowEditor';
import type { ServiceWorkflow, ServiceWorkflowAction } from './Service/types';

const TRIGGER_LABELS: Record<string, string> = {
  message_received: 'Mensagem Recebida',
  conversation_started: 'Conversa Iniciada',
  conversation_closed: 'Conversa Fechada',
  tag_added: 'Tag Adicionada',
  tag_removed: 'Tag Removida',
  agent_assigned: 'Agente Atribuido',
  agent_unassigned: 'Agente Removido',
  idle_timeout: 'Timeout Inativo',
  business_hours: 'Horario Comercial',
  keyword_match: 'Palavra-chave',
  channel_type: 'Tipo de Canal'
};

const ACTION_LABELS: Record<string, string> = {
  send_message: 'Mensagem',
  send_template: 'Template',
  assign_agent: 'Atribuir',
  assign_team: 'Equipe',
  add_tag: 'Tag',
  remove_tag: 'Tag',
  close_conversation: 'Fechar',
  set_priority: 'Prioridade',
  trigger_flow: 'Fluxo',
  send_notification: 'Notificar',
  webhook: 'Webhook',
  delay: 'Aguardar'
};

export function Automation() {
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
  } = useServiceWorkflows();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<ServiceWorkflow | null>(null);
  const [showLogs, setShowLogs] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    loadWorkflows();
    loadLogs();
  }, [loadWorkflows, loadLogs]);

  const handleEdit = (workflow: ServiceWorkflow) => {
    setSelectedWorkflow(workflow);
    setIsEditorOpen(true);
    setMenuOpen(null);
  };

  const handleCreate = () => {
    setSelectedWorkflow(null);
    setIsEditorOpen(true);
  };

  const handleSave = async (workflowData: Partial<ServiceWorkflow>, actions: Partial<ServiceWorkflowAction>[]) => {
    let workflow: ServiceWorkflow | null = null;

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

    await loadWorkflows();
  };

  const handleToggle = async (workflowId: string, isActive: boolean) => {
    await toggleWorkflow(workflowId, isActive);
  };

  const handleDelete = async (workflowId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta automacao?')) return;
    setDeleting(workflowId);
    await deleteWorkflow(workflowId);
    setDeleting(null);
    setMenuOpen(null);
  };

  const getWorkflowLogs = (workflowId: string) => {
    return logs.filter(l => l.workflow_id === workflowId).slice(0, 5);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const activeCount = workflows.filter(w => w.is_active).length;

  const triggerStats = workflows.reduce((acc, w) => {
    acc[w.trigger_type] = (acc[w.trigger_type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Zap className="text-amber-500" size={28} />
            Automacoes de Atendimento
          </h1>
          <p className="text-slate-600 mt-1">
            {workflows.length} {workflows.length === 1 ? 'automacao' : 'automacoes'} configuradas
            {activeCount > 0 && ` (${activeCount} ativas)`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadWorkflows()}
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

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-100 text-blue-600 rounded-lg">
              <Zap size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{workflows.length}</p>
              <p className="text-sm text-slate-500">Total</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-green-100 text-green-600 rounded-lg">
              <Play size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{activeCount}</p>
              <p className="text-sm text-slate-500">Ativas</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 text-amber-600 rounded-lg">
              <MessageSquare size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{triggerStats['message_received'] || 0}</p>
              <p className="text-sm text-slate-500">Por Mensagem</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-100 text-purple-600 rounded-lg">
              <Clock size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{triggerStats['idle_timeout'] || 0}</p>
              <p className="text-sm text-slate-500">Por Timeout</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {workflows.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap size={32} className="text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Nenhuma automacao configurada
            </h3>
            <p className="text-slate-500 mb-6 max-w-md mx-auto">
              Automatize tarefas repetitivas como respostas automaticas, atribuicao de agentes e notificacoes.
            </p>
            <button
              onClick={handleCreate}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus size={20} />
              Criar Primeira Automacao
            </button>
          </div>
        ) : (
          workflows.map(workflow => {
            const workflowLogs = getWorkflowLogs(workflow.id);
            const successCount = workflowLogs.filter(l => l.status === 'success').length;
            const failedCount = workflowLogs.filter(l => l.status === 'failed').length;

            return (
              <div
                key={workflow.id}
                className={`bg-white rounded-xl border transition-all ${
                  workflow.is_active ? 'border-green-200 shadow-sm' : 'border-slate-200'
                }`}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <button
                        onClick={() => handleToggle(workflow.id, !workflow.is_active)}
                        className={`mt-0.5 p-2 rounded-lg transition-colors ${
                          workflow.is_active
                            ? 'bg-green-100 text-green-600 hover:bg-green-200'
                            : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        {workflow.is_active ? <Play size={20} /> : <Pause size={20} />}
                      </button>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-slate-900">{workflow.name}</h3>
                          {workflow.is_active && (
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                              Ativo
                            </span>
                          )}
                        </div>

                        {workflow.description && (
                          <p className="text-sm text-slate-500 mt-1">{workflow.description}</p>
                        )}

                        <div className="flex items-center gap-4 mt-3 flex-wrap">
                          <div className="flex items-center gap-1.5 text-sm">
                            <Zap size={14} className="text-amber-500" />
                            <span className="text-slate-600">{TRIGGER_LABELS[workflow.trigger_type]}</span>
                          </div>

                          {workflow.channels && workflow.channels.length > 0 && (
                            <div className="flex items-center gap-1.5 text-sm">
                              <ChevronRight size={14} className="text-slate-400" />
                              <div className="flex items-center gap-1">
                                {workflow.channels.slice(0, 3).map((channel, i) => (
                                  <span
                                    key={i}
                                    className="px-1.5 py-0.5 bg-blue-100 text-blue-600 text-xs rounded capitalize"
                                  >
                                    {channel}
                                  </span>
                                ))}
                                {workflow.channels.length > 3 && (
                                  <span className="text-xs text-slate-400">
                                    +{workflow.channels.length - 3}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                          {workflow.actions && workflow.actions.length > 0 && (
                            <div className="flex items-center gap-1.5 text-sm">
                              <ChevronRight size={14} className="text-slate-400" />
                              <div className="flex items-center gap-1">
                                {workflow.actions.slice(0, 3).map((action, i) => (
                                  <span
                                    key={i}
                                    className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-xs rounded"
                                  >
                                    {ACTION_LABELS[action.action_type]}
                                  </span>
                                ))}
                                {workflow.actions.length > 3 && (
                                  <span className="text-xs text-slate-400">
                                    +{workflow.actions.length - 3}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {workflowLogs.length > 0 && (
                        <div className="flex items-center gap-3 mr-4 text-sm">
                          {successCount > 0 && (
                            <span className="flex items-center gap-1 text-green-600">
                              <CheckCircle size={14} />
                              {successCount}
                            </span>
                          )}
                          {failedCount > 0 && (
                            <span className="flex items-center gap-1 text-red-600">
                              <XCircle size={14} />
                              {failedCount}
                            </span>
                          )}
                        </div>
                      )}

                      <button
                        onClick={() => setShowLogs(showLogs === workflow.id ? null : workflow.id)}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
                        title="Ver historico"
                      >
                        <History size={18} />
                      </button>

                      <div className="relative">
                        <button
                          onClick={() => setMenuOpen(menuOpen === workflow.id ? null : workflow.id)}
                          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
                        >
                          <MoreVertical size={18} />
                        </button>

                        {menuOpen === workflow.id && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setMenuOpen(null)}
                            />
                            <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-20">
                              <button
                                onClick={() => handleEdit(workflow)}
                                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                              >
                                <Edit2 size={14} />
                                Editar
                              </button>
                              <button
                                onClick={() => handleDelete(workflow.id)}
                                disabled={deleting === workflow.id}
                                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                              >
                                <Trash2 size={14} />
                                {deleting === workflow.id ? 'Excluindo...' : 'Excluir'}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {showLogs === workflow.id && (
                  <div className="border-t border-slate-200 p-4 bg-slate-50">
                    <h4 className="text-sm font-medium text-slate-700 mb-3">
                      Historico de Execucoes
                    </h4>

                    {workflowLogs.length === 0 ? (
                      <p className="text-sm text-slate-500 italic">
                        Nenhuma execucao registrada
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {workflowLogs.map(log => (
                          <div
                            key={log.id}
                            className="flex items-center justify-between py-2 px-3 bg-white rounded-lg border border-slate-200"
                          >
                            <div className="flex items-center gap-3">
                              {log.status === 'success' ? (
                                <CheckCircle size={16} className="text-green-500" />
                              ) : log.status === 'failed' ? (
                                <XCircle size={16} className="text-red-500" />
                              ) : (
                                <AlertCircle size={16} className="text-amber-500" />
                              )}
                              <span className="text-sm text-slate-600">
                                {TRIGGER_LABELS[log.trigger_type]}
                              </span>
                              {log.error_message && (
                                <span className="text-xs text-red-500 truncate max-w-[200px]">
                                  {log.error_message}
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-slate-400">
                              {formatDate(log.executed_at)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {isEditorOpen && (
        <ServiceWorkflowEditor
          workflow={selectedWorkflow}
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
