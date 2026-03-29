import { Building2, User, Calendar, DollarSign } from 'lucide-react';
import type { Deal } from '../types';

interface KanbanCardProps {
  deal: Deal;
  onClick: () => void;
  isDragging?: boolean;
}

export function KanbanCard({ deal, onClick, isDragging }: KanbanCardProps) {
  const formatCurrency = (value: number, currency: string = 'BRL') => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency
    }).format(value);
  };

  const formatDate = (date: string | null) => {
    if (!date) return null;
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short'
    });
  };

  const isOverdue = deal.expected_close_date && new Date(deal.expected_close_date) < new Date() && deal.status === 'open';

  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-lg border border-slate-200 p-3 cursor-pointer
        hover:shadow-md hover:border-slate-300 transition-all duration-200
        ${isDragging ? 'shadow-lg scale-[1.02] rotate-1 opacity-90' : ''}
        ${deal.status === 'won' ? 'border-l-4 border-l-green-500' : ''}
        ${deal.status === 'lost' ? 'border-l-4 border-l-red-500 opacity-60' : ''}
      `}
    >
      <h4 className="font-medium text-slate-900 text-sm mb-2 line-clamp-2">
        {deal.name}
      </h4>

      {deal.value > 0 && (
        <div className="flex items-center gap-1 text-sm font-semibold text-slate-700 mb-2">
          <DollarSign size={14} className="text-green-600" />
          {formatCurrency(deal.value, deal.currency)}
        </div>
      )}

      <div className="space-y-1.5">
        {deal.company && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Building2 size={12} />
            <span className="truncate">{deal.company.name}</span>
          </div>
        )}

        {deal.contact && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <User size={12} />
            <span className="truncate">{deal.contact.name}</span>
          </div>
        )}

        {deal.expected_close_date && (
          <div className={`flex items-center gap-1.5 text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-slate-500'}`}>
            <Calendar size={12} />
            <span>{formatDate(deal.expected_close_date)}</span>
          </div>
        )}
      </div>

      {deal.owner && (
        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-medium text-slate-600">
            {deal.owner.full_name?.charAt(0).toUpperCase() || '?'}
          </div>
          <span className="text-xs text-slate-500 truncate">{deal.owner.full_name}</span>
        </div>
      )}
    </div>
  );
}
