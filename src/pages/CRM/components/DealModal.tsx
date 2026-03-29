import { useState, useEffect } from 'react';
import { X, Building2, User, Calendar, DollarSign, Briefcase } from 'lucide-react';
import type { Deal, Stage, Company } from '../types';

interface DealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Deal>) => void;
  deal?: Deal | null;
  stages: Stage[];
  companies: Company[];
  contacts: { id: string; name: string; email: string }[];
}

export function DealModal({ isOpen, onClose, onSave, deal, stages, companies, contacts }: DealModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    value: '',
    currency: 'BRL',
    stage_id: '',
    company_id: '',
    contact_id: '',
    expected_close_date: '',
    lost_reason: ''
  });

  useEffect(() => {
    if (deal) {
      setFormData({
        name: deal.name,
        value: deal.value?.toString() || '',
        currency: deal.currency || 'BRL',
        stage_id: deal.stage_id,
        company_id: deal.company_id || '',
        contact_id: deal.contact_id || '',
        expected_close_date: deal.expected_close_date || '',
        lost_reason: deal.lost_reason || ''
      });
    } else {
      const firstStage = stages.find(s => !s.is_won && !s.is_lost);
      setFormData({
        name: '',
        value: '',
        currency: 'BRL',
        stage_id: firstStage?.id || '',
        company_id: '',
        contact_id: '',
        expected_close_date: '',
        lost_reason: ''
      });
    }
  }, [deal, stages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: formData.name,
      value: parseFloat(formData.value) || 0,
      currency: formData.currency,
      stage_id: formData.stage_id,
      company_id: formData.company_id || null,
      contact_id: formData.contact_id || null,
      expected_close_date: formData.expected_close_date || null,
      lost_reason: formData.lost_reason
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            {deal ? 'Editar Negocio' : 'Novo Negocio'}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Briefcase size={14} className="inline mr-1" />
              Nome do Negocio *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              placeholder="Ex: Contrato de servicos"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                <DollarSign size={14} className="inline mr-1" />
                Valor
              </label>
              <input
                type="number"
                value={formData.value}
                onChange={(e) => setFormData(prev => ({ ...prev, value: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                placeholder="0,00"
                step="0.01"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Moeda
              </label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData(prev => ({ ...prev, currency: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              >
                <option value="BRL">BRL - Real</option>
                <option value="USD">USD - Dolar</option>
                <option value="EUR">EUR - Euro</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Estagio
            </label>
            <select
              value={formData.stage_id}
              onChange={(e) => setFormData(prev => ({ ...prev, stage_id: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            >
              {stages.map(stage => (
                <option key={stage.id} value={stage.id}>
                  {stage.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Building2 size={14} className="inline mr-1" />
              Empresa
            </label>
            <select
              value={formData.company_id}
              onChange={(e) => setFormData(prev => ({ ...prev, company_id: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            >
              <option value="">Selecione uma empresa</option>
              {companies.map(company => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <User size={14} className="inline mr-1" />
              Contato
            </label>
            <select
              value={formData.contact_id}
              onChange={(e) => setFormData(prev => ({ ...prev, contact_id: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            >
              <option value="">Selecione um contato</option>
              {contacts.map(contact => (
                <option key={contact.id} value={contact.id}>
                  {contact.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Calendar size={14} className="inline mr-1" />
              Previsao de Fechamento
            </label>
            <input
              type="date"
              value={formData.expected_close_date}
              onChange={(e) => setFormData(prev => ({ ...prev, expected_close_date: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {deal ? 'Salvar' : 'Criar Negocio'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
