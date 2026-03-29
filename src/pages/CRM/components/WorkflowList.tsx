import { useState } from 'react';
import { Plus, Zap, Play, Pause, Trash2, CreditCard as Edit2, ChevronRight, Clock, CheckCircle, XCircle, AlertCircle, MoreVertical, History } from 'lucide-react';
import type { Workflow, WorkflowLog, Pipeline, Stage } from '../types';

interface WorkflowListProps {
  workflows: Workflow[];
  logs: WorkflowLog[];
  pipelines: Pipeline[];
  onToggle: (workflowId: string, isActive: boolean) => Promise<void>;
  onEdit: (workflow: Workflow) => void;
  onDelete: (workflowId: string) => Promise<void>;
  onCreate: () => void;
}

const TRIGGER_LABELS: Record<string, string> = {
  stage_changed: 'Estagio Alterado',
  deal_created: 'Negocio Criado',
  deal_won: 'Negocio Ganho',
  deal_lost: 'Negocio Perdido',
  value_updated: 'Valor Alterado',
  activity_completed: 'Atividade Concluida',
  deal_idle: 'Negocio Parado',
  field_updated: 'Campo Atualizado'
};

const ACTION_LABELS: Record<string, string> = {
  send_email: 'Email',
  create_activity: 'Atividade',
  create_task: 'Tarefa',
  move_stage: 'Mover',
  assign_owner: 'Atribuir',
  add_tag: 'Tag',
  remove_tag: 'Tag',
  update_field: 'Campo',
  update_probability: 'Prob.',
  send_notification: 'Notificar',
  webhook: 'Webhook',
  delay: 'Aguardar'
};

export function WorkflowList({
  workflows,
  logs,
  pipelines,
  onToggle,
  onEdit,
  onDelete,
  onCreate
}: WorkflowListProps) {
  const [showLogs, setShowLogs] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (workflowId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta automacao?')) return;
    setDeleting(workflowId);
    await onDelete(workflowId);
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

  if (workflows.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Zap size={32} className="text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">
          Nenhuma automacao configurada
        </h3>
        <p className="text-slate-500 mb-6 max-w-md mx-auto">
          Automatize tarefas repetitivas como envio de emails, criacao de atividades e notificacoes.
        </p>
        <button
          onClick={onCreate}
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={20} />
          Criar Primeira Automacao
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {workflows.map(workflow => {
        const pipeline = pipelines.find(p => p.id === workflow.pipeline_id);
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
                    onClick={() => onToggle(workflow.id, !workflow.is_active)}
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

                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-1.5 text-sm">
                        <Zap size={14} className="text-amber-500" />
                        <span className="text-slate-600">{TRIGGER_LABELS[workflow.trigger_type]}</span>
                      </div>

                      {pipeline && (
                        <div className="flex items-center gap-1.5 text-sm">
                          <ChevronRight size={14} className="text-slate-400" />
                          <span className="text-slate-500">{pipeline.name}</span>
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
                            onClick={() => {
                              onEdit(workflow);
                              setMenuOpen(null);
                            }}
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
      })}
    </div>
  );
}
