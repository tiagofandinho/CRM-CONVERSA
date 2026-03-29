import { useState } from 'react';
import {
  X, Plus, Trash2, GripVertical, ChevronDown, ChevronUp,
  MessageSquare, User, Tag, XCircle, Send, Clock, Bell,
  ArrowRight, Globe, GitBranch, Save, AlertCircle, Users
} from 'lucide-react';
import type { ServiceWorkflow, ServiceWorkflowAction, ServiceWorkflowTriggerType, ServiceWorkflowActionType, WorkflowCondition } from '../types';

interface ServiceWorkflowEditorProps {
  workflow: ServiceWorkflow | null;
  onSave: (workflow: Partial<ServiceWorkflow>, actions: Partial<ServiceWorkflowAction>[]) => Promise<void>;
  onClose: () => void;
}

const TRIGGER_OPTIONS: { value: ServiceWorkflowTriggerType; label: string; description: string; icon: React.ReactNode }[] = [
  { value: 'message_received', label: 'Mensagem Recebida', description: 'Quando uma nova mensagem chega', icon: <MessageSquare size={16} /> },
  { value: 'conversation_started', label: 'Conversa Iniciada', description: 'Quando uma nova conversa e criada', icon: <Plus size={16} /> },
  { value: 'conversation_closed', label: 'Conversa Fechada', description: 'Quando uma conversa e encerrada', icon: <XCircle size={16} /> },
  { value: 'tag_added', label: 'Tag Adicionada', description: 'Quando uma tag e adicionada', icon: <Tag size={16} /> },
  { value: 'agent_assigned', label: 'Agente Atribuido', description: 'Quando um agente e atribuido', icon: <User size={16} /> },
  { value: 'idle_timeout', label: 'Timeout Inativo', description: 'Quando a conversa fica inativa', icon: <Clock size={16} /> },
  { value: 'keyword_match', label: 'Palavra-chave', description: 'Quando mensagem contem palavra-chave', icon: <MessageSquare size={16} /> },
  { value: 'channel_type', label: 'Tipo de Canal', description: 'Baseado no canal de origem', icon: <GitBranch size={16} /> }
];

const ACTION_OPTIONS: { value: ServiceWorkflowActionType; label: string; icon: React.ReactNode }[] = [
  { value: 'send_message', label: 'Enviar Mensagem', icon: <Send size={16} /> },
  { value: 'send_template', label: 'Enviar Template', icon: <MessageSquare size={16} /> },
  { value: 'assign_agent', label: 'Atribuir Agente', icon: <User size={16} /> },
  { value: 'assign_team', label: 'Atribuir Equipe', icon: <Users size={16} /> },
  { value: 'add_tag', label: 'Adicionar Tag', icon: <Tag size={16} /> },
  { value: 'remove_tag', label: 'Remover Tag', icon: <Tag size={16} /> },
  { value: 'close_conversation', label: 'Fechar Conversa', icon: <XCircle size={16} /> },
  { value: 'set_priority', label: 'Definir Prioridade', icon: <AlertCircle size={16} /> },
  { value: 'trigger_flow', label: 'Iniciar Fluxo', icon: <GitBranch size={16} /> },
  { value: 'send_notification', label: 'Enviar Notificacao', icon: <Bell size={16} /> },
  { value: 'webhook', label: 'Chamar Webhook', icon: <Globe size={16} /> },
  { value: 'delay', label: 'Aguardar', icon: <Clock size={16} /> }
];

const CHANNELS = [
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'messenger', label: 'Messenger' },
  { id: 'email', label: 'Email' },
  { id: 'webchat', label: 'Web Chat' },
  { id: 'telegram', label: 'Telegram' }
];

export function ServiceWorkflowEditor({ workflow, onSave, onClose }: ServiceWorkflowEditorProps) {
  const [name, setName] = useState(workflow?.name || '');
  const [description, setDescription] = useState(workflow?.description || '');
  const [triggerType, setTriggerType] = useState<ServiceWorkflowTriggerType>(workflow?.trigger_type || 'message_received');
  const [triggerConfig, setTriggerConfig] = useState<Record<string, unknown>>(workflow?.trigger_config || {});
  const [conditions, setConditions] = useState<WorkflowCondition[]>(workflow?.conditions || []);
  const [channels, setChannels] = useState<string[]>(workflow?.channels || []);
  const [actions, setActions] = useState<Partial<ServiceWorkflowAction>[]>(workflow?.actions || []);
  const [expandedAction, setExpandedAction] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const validate = (): boolean => {
    const newErrors: string[] = [];
    if (!name.trim()) newErrors.push('Nome e obrigatorio');
    if (!triggerType) newErrors.push('Selecione um gatilho');
    if (actions.length === 0) newErrors.push('Adicione pelo menos uma acao');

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
        trigger_type: triggerType,
        trigger_config: triggerConfig,
        conditions,
        channels
      }, actions);
      onClose();
    } catch (error) {
      console.error('Error saving workflow:', error);
      setErrors(['Erro ao salvar automacao']);
    }
    setSaving(false);
  };

  const addAction = () => {
    setActions([...actions, {
      action_type: 'send_message',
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

  const updateAction = (index: number, updates: Partial<ServiceWorkflowAction>) => {
    setActions(actions.map((a, i) => i === index ? { ...a, ...updates } : a));
  };

  const toggleChannel = (channelId: string) => {
    setChannels(prev =>
      prev.includes(channelId)
        ? prev.filter(c => c !== channelId)
        : [...prev, channelId]
    );
  };

  const renderTriggerConfig = () => {
    switch (triggerType) {
      case 'keyword_match':
        return (
          <div className="mt-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Palavras-chave (separadas por virgula)</label>
            <input
              type="text"
              value={(triggerConfig.keywords as string) || ''}
              onChange={(e) => setTriggerConfig({ ...triggerConfig, keywords: e.target.value })}
              placeholder="Ex: orcamento, preco, valor"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
        );
      case 'idle_timeout':
        return (
          <div className="mt-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Tempo de inatividade (minutos)</label>
            <input
              type="number"
              value={(triggerConfig.timeout_minutes as number) || 30}
              onChange={(e) => setTriggerConfig({ ...triggerConfig, timeout_minutes: parseInt(e.target.value) })}
              min={1}
              className="w-32 px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
        );
      case 'tag_added':
        return (
          <div className="mt-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Tag especifica (opcional)</label>
            <input
              type="text"
              value={(triggerConfig.tag as string) || ''}
              onChange={(e) => setTriggerConfig({ ...triggerConfig, tag: e.target.value })}
              placeholder="Deixe vazio para qualquer tag"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
        );
      default:
        return null;
    }
  };

  const renderActionConfig = (action: Partial<ServiceWorkflowAction>, index: number) => {
    const config = action.action_config || {};

    switch (action.action_type) {
      case 'send_message':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mensagem</label>
              <textarea
                value={(config.message as string) || ''}
                onChange={(e) => updateAction(index, { action_config: { ...config, message: e.target.value } })}
                rows={4}
                placeholder="Use {{contact.name}}, {{conversation.id}} como variaveis"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none"
              />
            </div>
          </div>
        );

      case 'assign_agent':
        return (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Metodo de Atribuicao</label>
              <select
                value={(config.method as string) || 'round_robin'}
                onChange={(e) => updateAction(index, { action_config: { ...config, method: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                <option value="round_robin">Round Robin</option>
                <option value="least_busy">Menos Ocupado</option>
                <option value="specific">Agente Especifico</option>
              </select>
            </div>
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
              placeholder="Ex: vip, urgente"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>
        );

      case 'set_priority':
        return (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Prioridade</label>
            <select
              value={(config.priority as string) || 'normal'}
              onChange={(e) => updateAction(index, { action_config: { ...config, priority: e.target.value } })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
            >
              <option value="low">Baixa</option>
              <option value="normal">Normal</option>
              <option value="high">Alta</option>
              <option value="urgent">Urgente</option>
            </select>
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
                value={(config.unit as string) || 'minutes'}
                onChange={(e) => updateAction(index, { action_config: { ...config, unit: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                <option value="seconds">Segundos</option>
                <option value="minutes">Minutos</option>
                <option value="hours">Horas</option>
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
                placeholder="Ex: Nova conversa de {{contact.name}}"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Notificar</label>
              <select
                value={(config.notify as string) || 'assigned'}
                onChange={(e) => updateAction(index, { action_config: { ...config, notify: e.target.value } })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              >
                <option value="assigned">Agente Atribuido</option>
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
              {workflow ? 'Editar Automacao' : 'Nova Automacao de Atendimento'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Configure gatilhos e acoes para automatizar o atendimento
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
                placeholder="Ex: Resposta automatica fora do horario"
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
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Canais (deixe vazio para todos)</label>
            <div className="flex flex-wrap gap-2">
              {CHANNELS.map(channel => (
                <button
                  key={channel.id}
                  onClick={() => toggleChannel(channel.id)}
                  className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                    channels.includes(channel.id)
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {channel.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <MessageSquare size={16} className="text-amber-500" />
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
                <ArrowRight size={16} className="text-green-500" />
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
                            updateAction(index, { action_type: e.target.value as ServiceWorkflowActionType, action_config: {} });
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
