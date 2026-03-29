import { useState, useEffect } from 'react';
import {
  BarChart3, TrendingUp, Filter as FilterIcon, PieChart, Users, Clock,
  Target, Download, RefreshCw, Calendar, ChevronDown, FileJson, FileSpreadsheet
} from 'lucide-react';
import { useReports, ReportData } from '../hooks/useReports';
import { useCRM } from '../hooks/useCRM';

const REPORT_TYPES = [
  { id: 'pipeline_performance', name: 'Performance do Pipeline', icon: BarChart3, description: 'Visao geral de negocios por estagio' },
  { id: 'sales_forecast', name: 'Previsao de Vendas', icon: TrendingUp, description: 'Projecao de receita por periodo' },
  { id: 'conversion_funnel', name: 'Funil de Conversao', icon: FilterIcon, description: 'Taxa de conversao entre estagios' },
  { id: 'owner_performance', name: 'Performance por Responsavel', icon: Users, description: 'Resultados individuais da equipe' },
  { id: 'deal_velocity', name: 'Velocidade de Fechamento', icon: Clock, description: 'Tempo medio para fechar negocios' },
  { id: 'win_loss_analysis', name: 'Analise de Ganhos/Perdas', icon: Target, description: 'Razoes de perda e taxa de sucesso' }
];

export function ReportsPanel() {
  const { pipelines } = useCRM();
  const { generating, generateReport, exportReport } = useReports();

  const [selectedReport, setSelectedReport] = useState(REPORT_TYPES[0].id);
  const [selectedPipeline, setSelectedPipeline] = useState<string>('');
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | '365d' | 'all'>('30d');
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const getDateRange = () => {
    const end = new Date();
    const start = new Date();

    switch (dateRange) {
      case '7d':
        start.setDate(start.getDate() - 7);
        break;
      case '30d':
        start.setDate(start.getDate() - 30);
        break;
      case '90d':
        start.setDate(start.getDate() - 90);
        break;
      case '365d':
        start.setDate(start.getDate() - 365);
        break;
      case 'all':
        return undefined;
    }

    return { start, end };
  };

  const handleGenerate = async () => {
    const data = await generateReport(
      selectedReport,
      selectedPipeline || undefined,
      getDateRange()
    );
    setReportData(data);
  };

  const handleExport = (format: 'csv' | 'json') => {
    if (reportData) {
      exportReport(reportData, format);
    }
    setShowExportMenu(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const renderReportContent = () => {
    if (!reportData) {
      return (
        <div className="text-center py-16 text-slate-500">
          <BarChart3 size={48} className="mx-auto mb-4 opacity-50" />
          <p>Selecione um tipo de relatorio e clique em Gerar</p>
        </div>
      );
    }

    const { summary, data } = reportData;

    switch (reportData.type) {
      case 'pipeline_performance':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Total de Negocios" value={summary.totalDeals as number} />
              <StatCard label="Negocios Abertos" value={summary.openDeals as number} />
              <StatCard label="Negocios Ganhos" value={summary.wonDeals as number} color="green" />
              <StatCard label="Taxa de Conversao" value={formatPercent(summary.conversionRate as number)} color="blue" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <StatCard label="Valor Total" value={formatCurrency(summary.totalValue as number)} large />
              <StatCard label="Valor Ganho" value={formatCurrency(summary.wonValue as number)} color="green" large />
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Por Estagio</h4>
              <div className="space-y-2">
                {(data.stages as { stageName: string; stageColor: string; count: number; totalValue: number }[])?.map((stage) => (
                  <div key={stage.stageName} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stage.stageColor }} />
                    <span className="flex-1 font-medium text-slate-700">{stage.stageName}</span>
                    <span className="text-sm text-slate-500">{stage.count} negocios</span>
                    <span className="text-sm font-medium text-slate-700">{formatCurrency(stage.totalValue)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'sales_forecast':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Pipeline Total" value={formatCurrency(summary.totalPipeline as number)} />
              <StatCard label="Pipeline Ponderado" value={formatCurrency(summary.weightedPipeline as number)} color="blue" />
              <StatCard label="Ticket Medio" value={formatCurrency(summary.avgDealSize as number)} />
              <StatCard label="Negocios em Aberto" value={summary.dealCount as number} />
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Previsao por Mes</h4>
              <div className="space-y-2">
                {(data.months as { month: string; count: number; value: number; weighted: number }[])?.map((month) => (
                  <div key={month.month} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <Calendar size={16} className="text-slate-400" />
                    <span className="flex-1 font-medium text-slate-700">{month.month}</span>
                    <span className="text-sm text-slate-500">{month.count} negocios</span>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-700">{formatCurrency(month.value)}</p>
                      <p className="text-xs text-slate-500">Pond.: {formatCurrency(month.weighted)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'conversion_funnel':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <StatCard label="Total de Leads" value={summary.totalLeads as number} />
              <StatCard label="Conversoes" value={summary.totalWon as number} color="green" />
              <StatCard label="Taxa Geral" value={formatPercent(summary.overallConversion as number)} color="blue" />
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Funil de Conversao</h4>
              <div className="space-y-1">
                {(data.funnel as { stageName: string; stageColor: string; count: number; conversionRate: number }[])?.map((stage, index) => {
                  const width = Math.max(20, 100 - (index * 15));
                  return (
                    <div key={stage.stageName} className="relative">
                      <div
                        className="h-12 rounded-lg flex items-center justify-between px-4"
                        style={{
                          backgroundColor: `${stage.stageColor}20`,
                          borderLeft: `4px solid ${stage.stageColor}`,
                          width: `${width}%`
                        }}
                      >
                        <span className="font-medium text-slate-700">{stage.stageName}</span>
                        <div className="text-right">
                          <span className="text-sm font-semibold text-slate-700">{stage.count}</span>
                          <span className="text-xs text-slate-500 ml-2">({formatPercent(stage.conversionRate)})</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case 'owner_performance':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <StatCard label="Total de Responsaveis" value={summary.totalOwners as number} />
              <StatCard label="Top Performer" value={String(summary.topPerformer)} />
              <StatCard label="Media por Responsavel" value={(summary.avgDealsPerOwner as number).toFixed(1)} />
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Ranking de Performance</h4>
              <div className="space-y-2">
                {(data.owners as { ownerName: string; totalDeals: number; wonDeals: number; wonValue: number }[])?.map((owner, index) => (
                  <div key={owner.ownerName} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      index === 0 ? 'bg-amber-100 text-amber-700' :
                      index === 1 ? 'bg-slate-200 text-slate-600' :
                      index === 2 ? 'bg-orange-100 text-orange-700' :
                      'bg-slate-100 text-slate-500'
                    }`}>
                      {index + 1}
                    </div>
                    <span className="flex-1 font-medium text-slate-700">{owner.ownerName}</span>
                    <div className="text-right">
                      <p className="text-sm">
                        <span className="text-green-600 font-medium">{owner.wonDeals}</span>
                        <span className="text-slate-400"> / </span>
                        <span className="text-slate-600">{owner.totalDeals}</span>
                      </p>
                      <p className="text-sm font-medium text-slate-700">{formatCurrency(owner.wonValue)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'deal_velocity':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Tempo Medio (dias)" value={summary.avgDaysToClose as number} />
              <StatCard label="Mais Rapido (dias)" value={summary.fastestDeal as number} color="green" />
              <StatCard label="Mais Lento (dias)" value={summary.slowestDeal as number} color="amber" />
              <StatCard label="Total Fechados" value={summary.totalClosedDeals as number} />
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Ultimos Negocios Fechados</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left px-3 py-2 text-slate-600">Negocio</th>
                      <th className="text-right px-3 py-2 text-slate-600">Valor</th>
                      <th className="text-right px-3 py-2 text-slate-600">Dias</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.deals as { dealName: string; value: number; daysToClose: number }[])?.map((deal, index) => (
                      <tr key={index} className="border-b border-slate-100">
                        <td className="px-3 py-2 text-slate-700">{deal.dealName}</td>
                        <td className="px-3 py-2 text-right text-slate-600">{formatCurrency(deal.value)}</td>
                        <td className="px-3 py-2 text-right">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            deal.daysToClose <= 7 ? 'bg-green-100 text-green-700' :
                            deal.daysToClose <= 30 ? 'bg-blue-100 text-blue-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>
                            {deal.daysToClose}d
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'win_loss_analysis':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <StatCard label="Ganhos" value={summary.wonCount as number} color="green" />
              <StatCard label="Perdidos" value={summary.lostCount as number} color="red" />
              <StatCard label="Taxa de Sucesso" value={formatPercent(summary.winRate as number)} color="blue" />
              <StatCard label="Valor Ganho" value={formatCurrency(summary.wonValue as number)} color="green" />
              <StatCard label="Valor Perdido" value={formatCurrency(summary.lostValue as number)} color="red" />
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Razoes de Perda</h4>
              <div className="space-y-2">
                {(data.lostReasons as { reason: string; count: number }[])?.map((item) => {
                  const total = (data.lostReasons as { count: number }[]).reduce((sum, r) => sum + r.count, 0);
                  const percent = total > 0 ? (item.count / total) * 100 : 0;
                  return (
                    <div key={item.reason} className="p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-slate-700">{item.reason}</span>
                        <span className="text-sm text-slate-500">{item.count} ({formatPercent(percent)})</span>
                      </div>
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-red-400 rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      default:
        return <p>Tipo de relatorio nao suportado</p>;
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-shrink-0 p-4 lg:p-6 border-b border-slate-200 bg-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
              <BarChart3 className="text-blue-600" size={24} />
              Relatorios do CRM
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Analise detalhada de performance e previsoes
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <select
              value={selectedReport}
              onChange={(e) => setSelectedReport(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
            >
              {REPORT_TYPES.map(type => (
                <option key={type.id} value={type.id}>{type.name}</option>
              ))}
            </select>

            <select
              value={selectedPipeline}
              onChange={(e) => setSelectedPipeline(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
            >
              <option value="">Todos os Pipelines</option>
              {pipelines.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as typeof dateRange)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
            >
              <option value="7d">Ultimos 7 dias</option>
              <option value="30d">Ultimos 30 dias</option>
              <option value="90d">Ultimos 90 dias</option>
              <option value="365d">Ultimo ano</option>
              <option value="all">Todo o periodo</option>
            </select>

            <button
              onClick={handleGenerate}
              disabled={generating}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {generating ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <RefreshCw size={16} />
              )}
              Gerar
            </button>

            {reportData && (
              <div className="relative">
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  <Download size={16} />
                  Exportar
                  <ChevronDown size={14} />
                </button>

                {showExportMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowExportMenu(false)} />
                    <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-20">
                      <button
                        onClick={() => handleExport('csv')}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <FileSpreadsheet size={14} />
                        Exportar CSV
                      </button>
                      <button
                        onClick={() => handleExport('json')}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <FileJson size={14} />
                        Exportar JSON
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 lg:p-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          {reportData && (
            <div className="mb-4 pb-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-900">{reportData.title}</h2>
              <p className="text-sm text-slate-500">
                Gerado em {new Date(reportData.generatedAt).toLocaleString('pt-BR')}
              </p>
            </div>
          )}
          {renderReportContent()}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, large }: { label: string; value: string | number; color?: string; large?: boolean }) {
  const colorClasses = {
    green: 'text-green-600',
    red: 'text-red-600',
    blue: 'text-blue-600',
    amber: 'text-amber-600'
  };

  return (
    <div className="bg-slate-50 rounded-lg p-4">
      <p className="text-sm text-slate-500 mb-1">{label}</p>
      <p className={`${large ? 'text-2xl' : 'text-xl'} font-semibold ${color ? colorClasses[color as keyof typeof colorClasses] : 'text-slate-900'}`}>
        {value}
      </p>
    </div>
  );
}
