import { useState, useEffect } from 'react';
import {
  X, Plus, Trash2, Play, Pause, GripVertical, ChevronDown, ChevronUp,
  Zap, Mail, CheckSquare, ArrowRight, User, Tag, Globe, Clock,
  Bell, Percent, Save, AlertCircle
} from 'lucide-react';
import type { Workflow, WorkflowAction, WorkflowTriggerType, WorkflowActionType, Stage, Pipeline } from '../types';

interface WorkflowEditorProps {
  workflow: Workflow | null;
  pipelines: Pipeline[];
  stages: Stage[];
  onSave: (workflow: Partial<Workflow>, actions: Partial<WorkflowAction>[]) => Promise<void>;
  onClose: () => void;
}

const TRIGGER_OPTIONS: { value: WorkflowTriggerType; label: string; description: string; icon: React.ReactNode }[] = [
  { value: 'deal_created', label: 'Negocio Criado', description: 'Quando um novo negocio e criado', icon: <Plus size={16} /> },
  { value: 'stage_changed', label: 'Estagio Alterado', description: 'Quando um negocio muda de estagio', icon: <ArrowRight size={16} /> },
  { value: 'deal_won', label: 'Negocio Ganho', description: 'Quando um negocio e marcado como ganho', icon: <CheckSquare size={16} /> },
  { value: 'deal_lost', label: 'Negocio Perdido', description: 'Quando um negocio e marcado como perdido', icon: <X size={16} /> },
  { value: 'value_updated', label: 'Valor Alterado', description: 'Quando o valor do negocio e alterado', icon: <Percent size={16} /> },
  { value: 'activity_completed', label: 'Atividade Concluida', description: 'Quando uma atividade e concluida', icon: <CheckSquare size={16} /> },
  { value: 'deal_idle', label: 'Negocio Parado', description: 'Quando um negocio fica parado por X dias', icon: <Clock size={16} /> },
  { value: 'field_updated', label: 'Campo Atualizado', description: 'Quando um campo especifico e alterado', icon: <Zap size={16} /> }
];

const ACTION_OPTIONS: { value: WorkflowActionType; label: string; icon: React.ReactNode }[] = [
  { value: 'send_email', label: 'Enviar Email', icon: <Mail size={16} /> },
  { value: 'create_activity', label: 'Criar Atividade', icon: <CheckSquare size={16} /> },
  { value: 'create_task', label: 'Criar Tarefa', icon: <CheckSquare size={16} /> },
  { value: 'move_stage', label: 'Mover Estagio', icon: <ArrowRight size={16} /> },
  { value: 'assign_owner', label: 'Atribuir Responsavel', icon: <User size={16} /> },
  { value: 'add_tag', label: 'Adicionar Tag', icon: <Tag size={16} /> },
  { value: 'remove_tag', label: 'Remover Tag', icon: <Tag size={16} /> },
  { value: 'update_field', label: 'Atualizar Campo', icon: <Zap size={16} /> },
  { value: 'update_probability', label: 'Atualizar Probabilidade', icon: <Percent size={16} /> },
  { value: 'send_notification', label: 'Enviar Notificacao', icon: <Bell size={16} /> },
  { value: 'webhook', label: 'Chamar Webhook', icon: <Globe size={16} /> },
  { value: 'delay', label: 'Aguardar', icon: <Clock size={16} /> }
];

export function WorkflowEditor({ workflow, pipelines, stages, onSave, onClose }: WorkflowEditorProps) {
  const [name, setName] = useState(workflow?.name || '');
  const [description, setDescription] = useState(workflow?.description || '');
  const [pipelineId, setPipelineId] = useState(workflow?.pipeline_id || '');
  const [triggerType, setTriggerType] = useState<WorkflowTriggerType>(workflow?.trigger_type || 'deal_created');
  const [triggerConfig, setTriggerConfig] = useState<Record<string, unknown>>(workflow?.trigger_config || {});
  const [actions, setActions] = useState<Partial<WorkflowAction>[]>(workflow?.actions || []);
  const [expandedAction, setExpandedAction] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const selectedPipelineStages = stages.filter(s => s.pipeline_id === pipelineId);

  const validate = (): boolean => {
    const newErrors: string[] = [];
    if (!name.trim()) newErrors.push('Nome e obrigatorio');
    if (!triggerType) newErrors.push('Selecione um gatilho');
    if (actions.length === 0) newErrors.push('Adicione pelo menos uma acao');

    actions.forEach((action, index) => {
      if (!action.action_type) {
        newErrors.push(`Acao ${index + 1}: Selecione um tipo`);
      }
    });

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      await onSave({
        id: workflow?.id,
        name,
        description,
        pipeline_id: pipelineId || null,
        trigger_type: triggerType,
        trigger_config: triggerConfig
      }, actions);
      onClose();
    } catch (error) {
      console.error('Error saving workflow:', error);
      setErrors(['Erro ao salvar workflow']);
    }
    setSaving(false);
  };

  const addAction = () => {
    setActions([...actions, {
      action_type: 'create_activity',
      action_config: {},
      position: actions.length,
      is_active: true
    }]);
    setExpandedAction(actions.length);
  };

  const removeAction = (index: number) => {
    setActions(actions.filter((_, i) => i !== index));
    setExpandedAction(null);
  };

  const updateAction = (index: number, updates: Partial<WorkflowAction>) => {
    setActions(actions.map((a, i) => i === index ? { ...a, ...updates } : a));
  };

  const renderTriggerConfig = () => {
    switch (triggerType) {
      case 'stage_changed':
        return (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">De Estagio</label>
              <select
                value={(triggerConfig.from_stage_id as string) || ''}
                onChange={(e) => setTriggerConfig({ ...triggerConfig, from_stage_id: e.target.value || null })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                <option value="">Qualquer</option>
                {selectedPipelineStages.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Para Estagio</label>
              <select
                value={(triggerConfig.to_stage_id as string) || ''}
                onChange={(e) => setTriggerConfig({ ...triggerConfig, to_stage_id: e.target.value || null })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                <option value="">Qualquer</option>
                {selectedPipelineStages.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
        );
      case 'deal_idle':
        return (
          <div className="mt-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Dias Parado</label>
            <input
              type="number"
              value={(triggerConfig.idle_days as number) || 7}
              onChange={(e) => setTriggerConfig({ ...triggerConfig, idle_days: parseInt(e.target.value) })}
              min={1}
              className="w-32 px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
        );
      case 'value_updated':
        return (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Condicao</label>
              <select
                value={(triggerConfig.condition as string) || 'any'}
                onChange={(e) => setTriggerConfig({ ...triggerConfig, condition: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                <option value="any">Qualquer alteracao</option>
                <option value="increased">Valor aumentou</option>
                <option value="decreased">Valor diminuiu</option>
                <option value="above">Valor acima de</option>
                <option value="below">Valor abaixo de</option>
              </select>
            </div>
            {['above', 'below'].includes(triggerConfig.condition as string) && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Valor</label>
                <input
                  type="number"
                  value={(triggerConfig.threshold as number) || 0}
                  onChange={(e) => setTriggerConfig({ ...triggerConfig, threshold: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  const renderActionConfig = (action: Partial<WorkflowAction>, index: number) => {
    const config = action.action_config || {};

    switch (action.action_type) {
      case 'send_email':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Assunto</label>
              <input
                type="text"
                value={(config.subject as string) || ''}
                onChange={(e) => updateAction(index, { action_config: { ...config, subject: e.target.value } })}
                placeholder="Ex: Atualizacao do negocio {{deal.name}}"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Destinatario</label>
              <select
                value={(config.recipient as string) || 'owner'}
                onChange={(e) => updateAction(index, { action_config: { ...config, recipient: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                <option value="owner">Responsavel do Negocio</option>
                <option value="contact">Contato do Negocio</option>
                <option value="custom">Email Personalizado</option>
              </select>
            </div>
            {config.recipient === 'custom' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={(config.email as string) || ''}
                  onChange={(e) => updateAction(index, { action_config: { ...config, email: e.target.value } })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mensagem</label>
              <textarea
                value={(config.body as string) || ''}
                onChange={(e) => updateAction(index, { action_config: { ...config, body: e.target.value } })}
                rows={4}
                placeholder="Use {{deal.name}}, {{deal.value}}, {{contact.name}} como variaveis"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none"
              />
            </div>
          </div>
        );

      case 'create_activity':
      case 'create_task':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Titulo</label>
              <input
                type="text"
                value={(config.title as string) || ''}
                onChange={(e) => updateAction(index, { action_config: { ...config, title: e.target.value } })}
                placeholder="Ex: Seguir com {{contact.name}}"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
              <select
                value={(config.activity_type as string) || 'task'}
                onChange={(e) => updateAction(index, { action_config: { ...config, activity_type: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                <option value="task">Tarefa</option>
                <option value="call">Ligacao</option>
                <option value="meeting">Reuniao</option>
                <option value="email">Email</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Prazo (dias)</label>
              <input
                type="number"
                value={(config.due_days as number) || 1}
                onChange={(e) => updateAction(index, { action_config: { ...config, due_days: parseInt(e.target.value) } })}
                min={0}
                className="w-32 px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
          </div>
        );

      case 'move_stage':
        return (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mover para Estagio</label>
            <select
              value={(config.stage_id as string) || ''}
              onChange={(e) => updateAction(index, { action_config: { ...config, stage_id: e.target.value } })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            >
              <option value="">Selecione...</option>
              {selectedPipelineStages.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
        );

      case 'add_tag':
      case 'remove_tag':
        return (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tag</label>
            <input
              type="text"
              value={(config.tag as string) || ''}
              onChange={(e) => updateAction(index, { action_config: { ...config, tag: e.target.value } })}
              placeholder="Ex: urgente"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
        );

      case 'update_probability':
        return (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nova Probabilidade (%)</label>
            <input
              type="number"
              value={(config.probability as number) || 0}
              onChange={(e) => updateAction(index, { action_config: { ...config, probability: parseInt(e.target.value) } })}
              min={0}
              max={100}
              className="w-32 px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
        );

      case 'webhook':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">URL</label>
              <input
                type="url"
                value={(config.url as string) || ''}
                onChange={(e) => updateAction(index, { action_config: { ...config, url: e.target.value } })}
                placeholder="https://..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Metodo</label>
              <select
                value={(config.method as string) || 'POST'}
                onChange={(e) => updateAction(index, { action_config: { ...config, method: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="PATCH">PATCH</option>
              </select>
            </div>
          </div>
        );

      case 'delay':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Quantidade</label>
              <input
                type="number"
                value={(config.amount as number) || 1}
                onChange={(e) => updateAction(index, { action_config: { ...config, amount: parseInt(e.target.value) } })}
                min={1}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Unidade</label>
              <select
                value={(config.unit as string) || 'hours'}
                onChange={(e) => updateAction(index, { action_config: { ...config, unit: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                <option value="minutes">Minutos</option>
                <option value="hours">Horas</option>
                <option value="days">Dias</option>
              </select>
            </div>
          </div>
        );

      case 'send_notification':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mensagem</label>
              <input
                type="text"
                value={(config.message as string) || ''}
                onChange={(e) => updateAction(index, { action_config: { ...config, message: e.target.value } })}
                placeholder="Ex: Novo negocio {{deal.name}} criado!"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Notificar</label>
              <select
                value={(config.notify as string) || 'owner'}
                onChange={(e) => updateAction(index, { action_config: { ...config, notify: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                <option value="owner">Responsavel do Negocio</option>
                <option value="all">Todos da Equipe</option>
                <option value="admins">Apenas Admins</option>
              </select>
            </div>
          </div>
        );

      default:
        return (
          <p className="text-sm text-slate-500 italic">Configure as opcoes desta acao</p>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              {workflow ? 'Editar Automacao' : 'Nova Automacao'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Configure gatilhos e acoes automaticas
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex gap-2 text-red-600">
                <AlertCircle size={20} />
                <div>
                  {errors.map((error, i) => (
                    <p key={i} className="text-sm">{error}</p>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Nome da Automacao</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Notificar quando negocio for ganho"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Descricao (opcional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descreva o que essa automacao faz..."
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Pipeline</label>
              <select
                value={pipelineId}
                onChange={(e) => setPipelineId(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              >
                <option value="">Todos os Pipelines</option>
                {pipelines.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Zap size={16} className="text-amber-500" />
              Gatilho
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {TRIGGER_OPTIONS.map(trigger => (
                <button
                  key={trigger.value}
                  onClick={() => {
                    setTriggerType(trigger.value);
                    setTriggerConfig({});
                  }}
                  className={`flex items-start gap-3 p-3 rounded-lg border text-left transition-all ${
                    triggerType === trigger.value
                      ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${
                    triggerType === trigger.value ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {trigger.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 text-sm">{trigger.label}</p>
                    <p className="text-xs text-slate-500 truncate">{trigger.description}</p>
                  </div>
                </button>
              ))}
            </div>
            {renderTriggerConfig()}
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Play size={16} className="text-green-500" />
                Acoes ({actions.length})
              </h3>
              <button
                onClick={addAction}
                className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
              >
                <Plus size={16} />
                Adicionar Acao
              </button>
            </div>

            <div className="space-y-3">
              {actions.map((action, index) => {
                const actionOption = ACTION_OPTIONS.find(a => a.value === action.action_type);
                const isExpanded = expandedAction === index;

                return (
                  <div
                    key={index}
                    className="border border-slate-200 rounded-lg overflow-hidden"
                  >
                    <div
                      className="flex items-center gap-3 p-3 bg-slate-50 cursor-pointer"
                      onClick={() => setExpandedAction(isExpanded ? null : index)}
                    >
                      <GripVertical size={16} className="text-slate-400" />
                      <div className="flex items-center gap-2 flex-1">
                        <div className="p-1.5 bg-white rounded border border-slate-200">
                          {actionOption?.icon}
                        </div>
                        <select
                          value={action.action_type || ''}
                          onChange={(e) => {
                            updateAction(index, { action_type: e.target.value as WorkflowActionType, action_config: {} });
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="flex-1 px-2 py-1 border border-slate-200 rounded text-sm bg-white"
                        >
                          {ACTION_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeAction(index);
                        }}
                        className="p-1 text-slate-400 hover:text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                      {isExpanded ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                    </div>

                    {isExpanded && (
                      <div className="p-4 border-t border-slate-200 bg-white">
                        {renderActionConfig(action, index)}
                      </div>
                    )}
                  </div>
                );
              })}

              {actions.length === 0 && (
                <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-lg">
                  <p className="text-slate-500 text-sm">Nenhuma acao configurada</p>
                  <button
                    onClick={addAction}
                    className="mt-2 text-sm text-blue-600 hover:text-blue-700"
                  >
                    Adicionar primeira acao
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-200 bg-slate-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? 'Salvando...' : 'Salvar Automacao'}
          </button>
        </div>
      </div>
    </div>
  );
}
