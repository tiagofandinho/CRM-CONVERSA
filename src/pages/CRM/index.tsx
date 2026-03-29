import { useState, useEffect } from 'react';
import {
  Plus, Building2, Search, LayoutGrid, List, RefreshCw,
  Upload, Zap, BarChart3, Settings as SettingsIcon
} from 'lucide-react';
import { useCRM } from './hooks/useCRM';
import { useRealtimeNotifications } from './hooks/useRealtimeNotifications';
import { KanbanColumn } from './components/KanbanColumn';
import { DealModal } from './components/DealModal';
import { DealDetailPanel } from './components/DealDetailPanel';
import { PipelineSelector } from './components/PipelineSelector';
import { CompanyModal } from './components/CompanyModal';
import { ImportWizard } from './components/ImportWizard';
import { supabase } from '../../lib/supabase';
import type { Deal, Company } from './types';

type ViewMode = 'kanban' | 'list';
type CRMTab = 'deals' | 'workflows' | 'reports' | 'settings';

export function CRM() {
  const {
    pipelines,
    currentPipeline,
    setCurrentPipeline,
    stages,
    deals,
    companies,
    loading,
    createPipeline,
    createDeal,
    updateDeal,
    moveDeal,
    deleteDeal,
    createCompany,
    getStageDeals,
    getStageValue,
    refreshDeals
  } = useCRM();

  useRealtimeNotifications();

  const [activeTab, setActiveTab] = useState<CRMTab>('deals');
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [detailDeal, setDetailDeal] = useState<Deal | null>(null);
  const [dragOverStageId, setDragOverStageId] = useState<string | null>(null);
  const [contacts, setContacts] = useState<{ id: string; name: string; email: string }[]>([]);

  useEffect(() => {
    async function loadContacts() {
      const { data } = await supabase
        .from('contacts')
        .select('id, full_name, email')
        .order('full_name');
      if (data) setContacts(data.map(c => ({ id: c.id, name: c.full_name, email: c.email })));
    }
    loadContacts();
  }, []);

  const handleDragStart = (e: React.DragEvent, deal: Deal) => {
    e.dataTransfer.setData('dealId', deal.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, stageId: string) => {
    e.preventDefault();
    const dealId = e.dataTransfer.getData('dealId');
    if (!dealId) return;

    const stageDeals = getStageDeals(stageId);
    const newPosition = stageDeals.length > 0
      ? Math.max(...stageDeals.map(d => d.position)) + 1
      : 0;

    await moveDeal(dealId, stageId, newPosition);
    setDragOverStageId(null);
  };

  const handleSaveDeal = async (data: Partial<Deal>) => {
    if (selectedDeal) {
      await updateDeal(selectedDeal.id, data);
    } else {
      await createDeal(data);
    }
    setIsDealModalOpen(false);
    setSelectedDeal(null);
  };

  const handleSaveCompany = async (data: Partial<Company>) => {
    await createCompany(data);
    setIsCompanyModalOpen(false);
  };

  const filteredDeals = searchQuery
    ? deals.filter(d =>
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.company?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.contact?.name?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : deals;

  const totalPipelineValue = deals
    .filter(d => d.status === 'open')
    .reduce((sum, d) => sum + (d.value || 0), 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Carregando CRM...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex-shrink-0 p-4 lg:p-6 border-b border-slate-200 bg-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <PipelineSelector
              pipelines={pipelines}
              currentPipeline={currentPipeline}
              onSelect={setCurrentPipeline}
              onCreate={(name) => createPipeline(name)}
            />

            {currentPipeline && (
              <div className="hidden lg:flex items-center gap-4 text-sm">
                <div className="text-slate-500">
                  <span className="font-semibold text-slate-900">{deals.filter(d => d.status === 'open').length}</span> negocios abertos
                </div>
                <div className="text-slate-500">
                  Total: <span className="font-semibold text-green-600">{formatCurrency(totalPipelineValue)}</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 lg:flex-none lg:w-64">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar negocios..."
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm"
              />
            </div>

            <button
              onClick={() => refreshDeals?.()}
              className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
              title="Atualizar"
            >
              <RefreshCw size={18} />
            </button>

            <div className="hidden lg:flex items-center border border-slate-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('kanban')}
                className={`p-2 ${viewMode === 'kanban' ? 'bg-slate-100 text-slate-700' : 'text-slate-400 hover:text-slate-600'}`}
                title="Kanban"
              >
                <LayoutGrid size={18} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-slate-100 text-slate-700' : 'text-slate-400 hover:text-slate-600'}`}
                title="Lista"
              >
                <List size={18} />
              </button>
            </div>

            <button
              onClick={() => setIsImportOpen(true)}
              className="hidden lg:flex items-center gap-2 px-3 py-2 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 text-sm"
              title="Importar dados"
            >
              <Upload size={16} />
              Importar
            </button>

            <button
              onClick={() => setIsCompanyModalOpen(true)}
              className="hidden lg:flex items-center gap-2 px-3 py-2 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 text-sm"
            >
              <Building2 size={16} />
              Empresa
            </button>

            <button
              onClick={() => {
                setSelectedDeal(null);
                setIsDealModalOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">Novo Negocio</span>
            </button>
          </div>
        </div>
      </div>

      {!currentPipeline ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md mx-auto p-8">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <LayoutGrid size={32} className="text-slate-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Crie seu primeiro Pipeline</h2>
            <p className="text-slate-600 mb-6">
              Organize seus negocios em estagios para acompanhar o progresso de cada venda.
            </p>
            <button
              onClick={() => createPipeline('Pipeline de Vendas')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Criar Pipeline
            </button>
          </div>
        </div>
      ) : viewMode === 'kanban' ? (
        <div className="flex-1 overflow-x-auto p-4 lg:p-6">
          <div className="flex gap-4 h-full min-w-max">
            {stages.map(stage => (
              <KanbanColumn
                key={stage.id}
                stage={stage}
                deals={searchQuery
                  ? filteredDeals.filter(d => d.stage_id === stage.id)
                  : getStageDeals(stage.id)
                }
                totalValue={getStageValue(stage.id)}
                onDealClick={(deal) => setDetailDeal(deal)}
                onDragStart={handleDragStart}
                onDragOver={(e) => {
                  handleDragOver(e);
                  setDragOverStageId(stage.id);
                }}
                onDrop={handleDrop}
                onQuickCreate={() => {
                  setSelectedDeal(null);
                  setIsDealModalOpen(true);
                }}
                isDragOver={dragOverStageId === stage.id}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Negocio</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Valor</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Estagio</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Empresa</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Previsao</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredDeals.map(deal => {
                  const stage = stages.find(s => s.id === deal.stage_id);
                  return (
                    <tr
                      key={deal.id}
                      onClick={() => setDetailDeal(deal)}
                      className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                    >
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-900">{deal.name}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {deal.value > 0 ? formatCurrency(deal.value) : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium"
                          style={{ backgroundColor: `${stage?.color}20`, color: stage?.color }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: stage?.color }} />
                          {stage?.name}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {deal.company?.name || '-'}
                      </td>
                      <td className="px-4 py-3 text-slate-600 text-sm">
                        {deal.expected_close_date
                          ? new Date(deal.expected_close_date).toLocaleDateString('pt-BR')
                          : '-'
                        }
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          deal.status === 'won'
                            ? 'bg-green-100 text-green-700'
                            : deal.status === 'lost'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {deal.status === 'won' ? 'Ganho' : deal.status === 'lost' ? 'Perdido' : 'Aberto'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {filteredDeals.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      Nenhum negocio encontrado
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <DealModal
        isOpen={isDealModalOpen}
        onClose={() => {
          setIsDealModalOpen(false);
          setSelectedDeal(null);
        }}
        onSave={handleSaveDeal}
        deal={selectedDeal}
        stages={stages}
        companies={companies}
        contacts={contacts}
      />

      <CompanyModal
        isOpen={isCompanyModalOpen}
        onClose={() => setIsCompanyModalOpen(false)}
        onSave={handleSaveCompany}
      />

      {detailDeal && (
        <DealDetailPanel
          deal={detailDeal}
          stages={stages}
          onClose={() => setDetailDeal(null)}
          onUpdate={(dealId, updates) => {
            updateDeal(dealId, updates);
            const updated = { ...detailDeal, ...updates };
            setDetailDeal(updated as Deal);
          }}
          onDelete={(dealId) => {
            deleteDeal(dealId);
            setDetailDeal(null);
          }}
        />
      )}

      {isImportOpen && (
        <ImportWizard
          onClose={() => setIsImportOpen(false)}
          onComplete={() => refreshDeals?.()}
        />
      )}
    </div>
  );
}
