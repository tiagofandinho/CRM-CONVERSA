import { useState, useEffect } from 'react';
import {
  Plus, Building2, Search, LayoutGrid, List, RefreshCw, Upload
} from 'lucide-react';
import { usePipelines, useDeals, useCreateDeal, useMoveDeal } from '../../hooks/useDeals';
import { KanbanColumn } from './components/KanbanColumn';
import { DealModal } from './components/DealModal';
import { PipelineSelector } from './components/PipelineSelector';
import { CompanyModal } from './components/CompanyModal';
import { ImportWizard } from './components/ImportWizard';
import { DealDrawer } from '../../components/CRM/DealDrawer';
import { supabase } from '../../lib/supabase';
import type { Pipeline, PipelineStage, Deal, CreateDealInput } from '../../types/deal';
import type { Company as LocalCompany } from './types';

type PipelineWithStages = Pipeline & { pipeline_stages: PipelineStage[] };

type ViewMode = 'kanban' | 'list';

export function CRM() {
  const pipelinesQuery = usePipelines();
  const pipelines = (pipelinesQuery.data ?? []) as PipelineWithStages[];

  const [currentPipeline, setCurrentPipeline] = useState<PipelineWithStages | null>(null);

  useEffect(() => {
    if (pipelines.length > 0 && !currentPipeline) {
      const defaultPipeline = pipelines.find(p => p.is_default) ?? pipelines[0];
      setCurrentPipeline(defaultPipeline);
    }
  }, [pipelines, currentPipeline]);

  const stages: PipelineStage[] = (currentPipeline?.pipeline_stages ?? [])
    .slice()
    .sort((a, b) => a.order - b.order);

  const dealsQuery = useDeals(currentPipeline?.id ?? null);
  const deals = dealsQuery.data ?? [];

  const createDeal = useCreateDeal();
  const moveDeal = useMoveDeal();

  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDealModalOpen, setIsDealModalOpen] = useState(false);
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [detailDeal, setDetailDeal] = useState<Deal | null>(null);
  const [dragOverStageId, setDragOverStageId] = useState<string | null>(null);
  const [contacts, setContacts] = useState<{ id: string; name: string; email: string }[]>([]);
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    async function loadAux() {
      const [{ data: contactsData }, { data: companiesData }] = await Promise.all([
        supabase.from('contacts').select('id, full_name, email').order('full_name'),
        supabase.from('companies').select('id, name').order('name'),
      ]);
      if (contactsData) setContacts(contactsData.map(c => ({ id: c.id, name: c.full_name, email: c.email })));
      if (companiesData) setCompanies(companiesData);
    }
    loadAux();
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
    const stageDeals = deals.filter(d => d.stage_id === stageId);
    const newOrder = stageDeals.length > 0
      ? Math.max(...stageDeals.map(d => d.stage_order)) + 1
      : 0;
    await moveDeal.mutateAsync({ dealId, stageId, order: newOrder });
    setDragOverStageId(null);
  };

  const handleSaveDeal = async (data: CreateDealInput) => {
    await createDeal.mutateAsync(data);
    setIsDealModalOpen(false);
  };

  const handleCreatePipeline = async (name: string) => {
    const { data } = await supabase
      .from('pipelines')
      .insert({ name, is_default: pipelines.length === 0 })
      .select('*, pipeline_stages(*)')
      .single();
    if (data) {
      await pipelinesQuery.refetch();
      setCurrentPipeline(data as PipelineWithStages);
    }
  };

  const getStageDeals = (stageId: string) =>
    deals.filter(d => d.stage_id === stageId).sort((a, b) => a.stage_order - b.stage_order);

  const getStageValue = (stageId: string) =>
    deals
      .filter(d => d.stage_id === stageId && !d.outcome)
      .reduce((sum, d) => sum + (d.value ?? 0), 0);

  const filteredDeals = searchQuery
    ? deals.filter(d => d.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : deals;

  const totalPipelineValue = deals
    .filter(d => !d.outcome)
    .reduce((sum, d) => sum + (d.value ?? 0), 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const loading = pipelinesQuery.isLoading;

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
              onSelect={(p) => setCurrentPipeline(p as PipelineWithStages)}
              onCreate={handleCreatePipeline}
            />

            {currentPipeline && (
              <div className="hidden lg:flex items-center gap-4 text-sm">
                <div className="text-slate-500">
                  <span className="font-semibold text-slate-900">{deals.filter(d => !d.outcome).length}</span> negócios abertos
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
                placeholder="Buscar negócios..."
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none text-sm"
              />
            </div>

            <button
              onClick={() => dealsQuery.refetch()}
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
              onClick={() => setIsDealModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">Novo Negócio</span>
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
              Organize seus negócios em estágios para acompanhar o progresso de cada venda.
            </p>
            <button
              onClick={() => handleCreatePipeline('Pipeline de Vendas')}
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
                onQuickCreate={() => setIsDealModalOpen(true)}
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
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Negócio</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Valor</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Estágio</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Previsão</th>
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
                        <span className="font-medium text-slate-900">{deal.title}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {deal.value != null && deal.value > 0 ? formatCurrency(deal.value) : '-'}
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
                      <td className="px-4 py-3 text-slate-600 text-sm">
                        {deal.expected_close_date
                          ? new Date(deal.expected_close_date).toLocaleDateString('pt-BR')
                          : '-'
                        }
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          deal.outcome === 'won'
                            ? 'bg-green-100 text-green-700'
                            : deal.outcome === 'lost'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {deal.outcome === 'won' ? 'Ganho' : deal.outcome === 'lost' ? 'Perdido' : 'Aberto'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {filteredDeals.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      Nenhum negócio encontrado
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {currentPipeline && (
        <DealModal
          isOpen={isDealModalOpen}
          onClose={() => setIsDealModalOpen(false)}
          onSave={handleSaveDeal}
          pipelineId={currentPipeline.id}
          stages={stages}
          companies={companies}
          contacts={contacts}
        />
      )}

      <CompanyModal
        isOpen={isCompanyModalOpen}
        onClose={() => setIsCompanyModalOpen(false)}
        onSave={(_data: Partial<LocalCompany>) => setIsCompanyModalOpen(false)}
      />

      <DealDrawer
        deal={detailDeal}
        isOpen={!!detailDeal}
        stages={stages}
        onClose={() => setDetailDeal(null)}
      />

      {isImportOpen && (
        <ImportWizard
          onClose={() => setIsImportOpen(false)}
          onComplete={() => dealsQuery.refetch()}
        />
      )}
    </div>
  );
}
