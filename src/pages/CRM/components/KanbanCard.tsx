import { Calendar, DollarSign } from 'lucide-react';
import type { Deal } from '../../../types/deal';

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

  const isOverdue = deal.expected_close_date && new Date(deal.expected_close_date) < new Date() && !deal.outcome;

  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-lg border border-slate-200 p-3 cursor-pointer
        hover:shadow-md hover:border-slate-300 transition-all duration-200
        ${isDragging ? 'shadow-lg scale-[1.02] rotate-1 opacity-90' : ''}
        ${deal.outcome === 'won' ? 'border-l-4 border-l-green-500' : ''}
        ${deal.outcome === 'lost' ? 'border-l-4 border-l-red-500 opacity-60' : ''}
      `}
    >
      <h4 className="font-medium text-slate-900 text-sm mb-2 line-clamp-2">
        {deal.title}
      </h4>

      {deal.value != null && deal.value > 0 && (
        <div className="flex items-center gap-1 text-sm font-semibold text-slate-700 mb-2">
          <DollarSign size={14} className="text-green-600" />
          {formatCurrency(deal.value, deal.currency)}
        </div>
      )}

      {deal.expected_close_date && (
        <div className={`flex items-center gap-1.5 text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-slate-500'}`}>
          <Calendar size={12} />
          <span>{formatDate(deal.expected_close_date)}</span>
        </div>
      )}
    </div>
  );
}
