import { useState, useEffect } from 'react';
import { X, Building2, User, Calendar, DollarSign, Clock, Phone, Mail, CheckCircle2, Circle, Trash2, CreditCard as Edit2, Plus, MessageSquare } from 'lucide-react';
import { useActivities } from '../hooks/useActivities';
import type { Deal, Stage, Activity } from '../types';

interface DealDetailPanelProps {
  deal: Deal | null;
  stages: Stage[];
  onClose: () => void;
  onUpdate: (dealId: string, updates: Partial<Deal>) => void;
  onDelete: (dealId: string) => void;
}

export function DealDetailPanel({ deal, stages, onClose, onUpdate, onDelete }: DealDetailPanelProps) {
  const { activities, loadActivities, createActivity, completeActivity, deleteActivity } = useActivities();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ name: '', value: '' });
  const [newActivity, setNewActivity] = useState({ title: '', type: 'task' as Activity['type'], due_date: '' });
  const [showActivityForm, setShowActivityForm] = useState(false);

  useEffect(() => {
    if (deal) {
      loadActivities({ dealId: deal.id });
      setEditData({ name: deal.name, value: deal.value?.toString() || '' });
    }
  }, [deal, loadActivities]);

  if (!deal) return null;

  const currentStage = stages.find(s => s.id === deal.stage_id);

  const formatCurrency = (value: number, currency: string = 'BRL') => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency
    }).format(value);
  };

  const formatDate = (date: string | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const handleSaveEdit = () => {
    onUpdate(deal.id, {
      name: editData.name,
      value: parseFloat(editData.value) || 0
    });
    setIsEditing(false);
  };

  const handleCreateActivity = async () => {
    if (!newActivity.title) return;

    await createActivity({
      deal_id: deal.id,
      title: newActivity.title,
      type: newActivity.type,
      due_date: newActivity.due_date || null
    });

    setNewActivity({ title: '', type: 'task', due_date: '' });
    setShowActivityForm(false);
  };

  const handleStageChange = (newStageId: string) => {
    const stage = stages.find(s => s.id === newStageId);
    if (!stage) return;

    const updates: Partial<Deal> = {
      stage_id: newStageId,
      probability: stage.deal_probability
    };

    if (stage.is_won) {
      updates.status = 'won';
    } else if (stage.is_lost) {
      updates.status = 'lost';
    } else {
      updates.status = 'open';
    }

    onUpdate(deal.id, updates);
  };

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'call': return Phone;
      case 'meeting': return Calendar;
      case 'email': return Mail;
      case 'note': return MessageSquare;
      default: return CheckCircle2;
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-white shadow-2xl z-50 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: currentStage?.color || '#6B7280' }}
          />
          <span className="text-sm font-medium text-slate-600">{currentStage?.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            <Edit2 size={18} />
          </button>
          <button
            onClick={() => {
              if (confirm('Tem certeza que deseja excluir este negocio?')) {
                onDelete(deal.id);
                onClose();
              }
            }}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
          >
            <Trash2 size={18} />
          </button>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-6">
          {isEditing ? (
            <div className="space-y-3">
              <input
                type="text"
                value={editData.name}
                onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 text-lg font-semibold border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  value={editData.value}
                  onChange={(e) => setEditData(prev => ({ ...prev, value: e.target.value }))}
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                  placeholder="Valor"
                />
                <button
                  onClick={handleSaveEdit}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Salvar
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-slate-900">{deal.name}</h2>
              {deal.value > 0 && (
                <div className="flex items-center gap-2 text-2xl font-bold text-green-600">
                  <DollarSign size={24} />
                  {formatCurrency(deal.value, deal.currency)}
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Estagio</label>
            <select
              value={deal.stage_id}
              onChange={(e) => handleStageChange(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            >
              {stages.map(stage => (
                <option key={stage.id} value={stage.id}>
                  {stage.name} ({stage.deal_probability}%)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {deal.company && (
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                  <Building2 size={12} />
                  Empresa
                </div>
                <p className="font-medium text-slate-900">{deal.company.name}</p>
              </div>
            )}
            {deal.contact && (
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                  <User size={12} />
                  Contato
                </div>
                <p className="font-medium text-slate-900">{deal.contact.name}</p>
                {deal.contact.email && (
                  <p className="text-xs text-slate-500">{deal.contact.email}</p>
                )}
              </div>
            )}
            <div className="p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                <Calendar size={12} />
                Previsao
              </div>
              <p className="font-medium text-slate-900">{formatDate(deal.expected_close_date)}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                <Clock size={12} />
                Criado em
              </div>
              <p className="font-medium text-slate-900">{formatDate(deal.created_at)}</p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-900">Atividades</h3>
              <button
                onClick={() => setShowActivityForm(!showActivityForm)}
                className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
              >
                <Plus size={16} />
                Adicionar
              </button>
            </div>

            {showActivityForm && (
              <div className="p-3 bg-slate-50 rounded-lg mb-3 space-y-2">
                <input
                  type="text"
                  value={newActivity.title}
                  onChange={(e) => setNewActivity(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Titulo da atividade"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                />
                <div className="flex gap-2">
                  <select
                    value={newActivity.type}
                    onChange={(e) => setNewActivity(prev => ({ ...prev, type: e.target.value as Activity['type'] }))}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                  >
                    <option value="task">Tarefa</option>
                    <option value="call">Ligacao</option>
                    <option value="meeting">Reuniao</option>
                    <option value="email">Email</option>
                    <option value="note">Nota</option>
                  </select>
                  <input
                    type="datetime-local"
                    value={newActivity.due_date}
                    onChange={(e) => setNewActivity(prev => ({ ...prev, due_date: e.target.value }))}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                  />
                </div>
                <button
                  onClick={handleCreateActivity}
                  className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                >
                  Criar Atividade
                </button>
              </div>
            )}

            <div className="space-y-2">
              {activities.map(activity => {
                const Icon = getActivityIcon(activity.type);
                return (
                  <div
                    key={activity.id}
                    className={`flex items-start gap-3 p-3 rounded-lg border ${
                      activity.is_completed ? 'bg-slate-50 border-slate-200' : 'bg-white border-slate-200'
                    }`}
                  >
                    <button
                      onClick={() => completeActivity(activity.id)}
                      className={`mt-0.5 ${activity.is_completed ? 'text-green-500' : 'text-slate-300 hover:text-green-500'}`}
                    >
                      {activity.is_completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Icon size={14} className="text-slate-400" />
                        <span className={`text-sm font-medium ${activity.is_completed ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                          {activity.title}
                        </span>
                      </div>
                      {activity.due_date && (
                        <p className="text-xs text-slate-500 mt-1">
                          {formatDate(activity.due_date)}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteActivity(activity.id)}
                      className="text-slate-300 hover:text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
              {activities.length === 0 && (
                <p className="text-sm text-slate-400 text-center py-4">
                  Nenhuma atividade registrada
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {deal.status !== 'open' && (
        <div className={`p-4 border-t ${deal.status === 'won' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <p className={`text-sm font-medium ${deal.status === 'won' ? 'text-green-700' : 'text-red-700'}`}>
            {deal.status === 'won' ? 'Negocio ganho!' : 'Negocio perdido'}
          </p>
        </div>
      )}
    </div>
  );
}
