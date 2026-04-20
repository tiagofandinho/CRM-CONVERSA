import { useState } from 'react';
import { Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { KanbanCard } from './KanbanCard';
import type { PipelineStage, Deal } from '../../../types/deal';

interface KanbanColumnProps {
  stage: PipelineStage;
  deals: Deal[];
  totalValue: number;
  onDealClick: (deal: Deal) => void;
  onDragStart: (e: React.DragEvent, deal: Deal) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, stageId: string) => void;
  onQuickCreate?: () => void;
  isDragOver?: boolean;
}

export function KanbanColumn({
  stage,
  deals,
  totalValue,
  onDealClick,
  onDragStart,
  onDragOver,
  onDrop,
  onQuickCreate,
  isDragOver
}: KanbanColumnProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(value);
  };

  return (
    <div
      className={`
        flex-shrink-0 w-72 bg-slate-50 rounded-xl flex flex-col max-h-full
        ${isDragOver ? 'ring-2 ring-blue-400 ring-offset-2' : ''}
        transition-all duration-200
      `}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, stage.id)}
    >
      <div className="p-3 border-b border-slate-200">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: stage.color }}
            />
            <h3 className="font-semibold text-slate-700 text-sm">{stage.name}</h3>
            <span className="text-xs text-slate-400 bg-slate-200 px-1.5 py-0.5 rounded-full">
              {deals.length}
            </span>
          </div>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            {isCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </button>
        </div>

        {totalValue > 0 && (
          <p className="text-xs text-slate-500 font-medium">
            {formatCurrency(totalValue)}
          </p>
        )}
      </div>

      {!isCollapsed && (
        <div className="flex-1 overflow-y-auto p-2 space-y-2 min-h-[200px]">
          {deals.map((deal) => (
            <div
              key={deal.id}
              draggable
              onDragStart={(e) => onDragStart(e, deal)}
            >
              <KanbanCard
                deal={deal}
                onClick={() => onDealClick(deal)}
              />
            </div>
          ))}

          {deals.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-sm">
              Nenhum negocio neste estagio
            </div>
          )}
        </div>
      )}

      {stage.type === 'active' && onQuickCreate && (
        <div className="p-2 border-t border-slate-200">
          <button
            onClick={onQuickCreate}
            className="w-full flex items-center justify-center gap-1 text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-100 py-2 rounded-lg transition-colors"
          >
            <Plus size={16} />
            Adicionar
          </button>
        </div>
      )}
    </div>
  );
}
