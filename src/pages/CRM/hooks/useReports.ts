import { useState, useCallback } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import type { CRMReport, Deal, Stage, Pipeline } from '../types';

export interface ReportData {
  type: string;
  title: string;
  generatedAt: string;
  data: Record<string, unknown>;
  summary: Record<string, unknown>;
}

export function useReports() {
  const { profile } = useAuth();
  const [reports, setReports] = useState<CRMReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const loadReports = useCallback(async () => {
    if (!profile?.organization_id) return;

    setLoading(true);

    const { data, error } = await supabase
      .from('crm_reports')
      .select('*')
      .eq('organization_id', profile.organization_id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading reports:', error);
    } else {
      setReports(data || []);
    }

    setLoading(false);
  }, [profile?.organization_id]);

  const createReport = async (reportData: Partial<CRMReport>) => {
    if (!profile?.organization_id) return null;

    const { data, error } = await supabase
      .from('crm_reports')
      .insert({
        organization_id: profile.organization_id,
        name: reportData.name || 'Novo Relatorio',
        description: reportData.description || '',
        report_type: reportData.report_type || 'pipeline_performance',
        config: reportData.config || {},
        filters: reportData.filters || {},
        schedule_enabled: false,
        schedule_cron: '',
        schedule_recipients: [],
        created_by: profile.id
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating report:', error);
      return null;
    }

    setReports(prev => [data, ...prev]);
    return data;
  };

  const updateReport = async (reportId: string, updates: Partial<CRMReport>) => {
    const { data, error } = await supabase
      .from('crm_reports')
      .update(updates)
      .eq('id', reportId)
      .select()
      .single();

    if (error) {
      console.error('Error updating report:', error);
      return null;
    }

    setReports(prev => prev.map(r => r.id === reportId ? data : r));
    return data;
  };

  const deleteReport = async (reportId: string) => {
    const { error } = await supabase
      .from('crm_reports')
      .delete()
      .eq('id', reportId);

    if (error) {
      console.error('Error deleting report:', error);
      return false;
    }

    setReports(prev => prev.filter(r => r.id !== reportId));
    return true;
  };

  const generateReport = useCallback(async (
    reportType: string,
    pipelineId?: string,
    dateRange?: { start: Date; end: Date }
  ): Promise<ReportData | null> => {
    if (!profile?.organization_id) return null;

    setGenerating(true);

    try {
      let query = supabase
        .from('crm_deals')
        .select(`
          *,
          company:crm_companies(id, name),
          contact:contacts(id, full_name),
          owner:profiles(id, full_name),
          stage:crm_stages(id, name, color, is_won, is_lost)
        `)
        .eq('organization_id', profile.organization_id);

      if (pipelineId) {
        query = query.eq('pipeline_id', pipelineId);
      }

      if (dateRange) {
        query = query.gte('created_at', dateRange.start.toISOString())
          .lte('created_at', dateRange.end.toISOString());
      }

      const { data: deals, error } = await query;

      if (error) {
        console.error('Error fetching deals for report:', error);
        return null;
      }

      const { data: stages } = await supabase
        .from('crm_stages')
        .select('*')
        .order('position');

      const reportData = generateReportData(reportType, deals || [], stages || []);

      setGenerating(false);
      return reportData;
    } catch (error) {
      console.error('Error generating report:', error);
      setGenerating(false);
      return null;
    }
  }, [profile?.organization_id]);

  const generateReportData = (
    reportType: string,
    deals: Deal[],
    stages: Stage[]
  ): ReportData => {
    const now = new Date().toISOString();

    switch (reportType) {
      case 'pipeline_performance': {
        const stageData = stages.map(stage => {
          const stageDeals = deals.filter(d => d.stage_id === stage.id);
          return {
            stageId: stage.id,
            stageName: stage.name,
            stageColor: stage.color,
            count: stageDeals.length,
            totalValue: stageDeals.reduce((sum, d) => sum + (d.value || 0), 0),
            avgValue: stageDeals.length > 0
              ? stageDeals.reduce((sum, d) => sum + (d.value || 0), 0) / stageDeals.length
              : 0
          };
        });

        const totalDeals = deals.length;
        const wonDeals = deals.filter(d => d.status === 'won');
        const lostDeals = deals.filter(d => d.status === 'lost');
        const openDeals = deals.filter(d => d.status === 'open');

        return {
          type: 'pipeline_performance',
          title: 'Performance do Pipeline',
          generatedAt: now,
          data: { stages: stageData },
          summary: {
            totalDeals,
            openDeals: openDeals.length,
            wonDeals: wonDeals.length,
            lostDeals: lostDeals.length,
            totalValue: deals.reduce((sum, d) => sum + (d.value || 0), 0),
            wonValue: wonDeals.reduce((sum, d) => sum + (d.value || 0), 0),
            conversionRate: totalDeals > 0 ? (wonDeals.length / totalDeals) * 100 : 0
          }
        };
      }

      case 'sales_forecast': {
        const openDeals = deals.filter(d => d.status === 'open');
        const byMonth: Record<string, { count: number; value: number; weighted: number }> = {};

        openDeals.forEach(deal => {
          const closeDate = deal.expected_close_date
            ? new Date(deal.expected_close_date)
            : new Date();
          const monthKey = `${closeDate.getFullYear()}-${String(closeDate.getMonth() + 1).padStart(2, '0')}`;

          if (!byMonth[monthKey]) {
            byMonth[monthKey] = { count: 0, value: 0, weighted: 0 };
          }

          byMonth[monthKey].count++;
          byMonth[monthKey].value += deal.value || 0;
          byMonth[monthKey].weighted += (deal.value || 0) * (deal.probability / 100);
        });

        const months = Object.entries(byMonth)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([month, data]) => ({ month, ...data }));

        return {
          type: 'sales_forecast',
          title: 'Previsao de Vendas',
          generatedAt: now,
          data: { months },
          summary: {
            totalPipeline: openDeals.reduce((sum, d) => sum + (d.value || 0), 0),
            weightedPipeline: openDeals.reduce((sum, d) => sum + (d.value || 0) * (d.probability / 100), 0),
            avgDealSize: openDeals.length > 0
              ? openDeals.reduce((sum, d) => sum + (d.value || 0), 0) / openDeals.length
              : 0,
            dealCount: openDeals.length
          }
        };
      }

      case 'conversion_funnel': {
        const funnelData = stages
          .filter(s => !s.is_won && !s.is_lost)
          .map((stage, index, arr) => {
            const stageDeals = deals.filter(d => d.stage_id === stage.id ||
              stages.findIndex(s => s.id === d.stage_id) >= index);
            const prevStageDeals = index > 0
              ? deals.filter(d => stages.findIndex(s => s.id === d.stage_id) >= index - 1)
              : deals;

            return {
              stageId: stage.id,
              stageName: stage.name,
              stageColor: stage.color,
              count: stageDeals.length,
              conversionRate: prevStageDeals.length > 0
                ? (stageDeals.length / prevStageDeals.length) * 100
                : 100
            };
          });

        const wonDeals = deals.filter(d => d.status === 'won');

        return {
          type: 'conversion_funnel',
          title: 'Funil de Conversao',
          generatedAt: now,
          data: { funnel: funnelData },
          summary: {
            totalLeads: deals.length,
            totalWon: wonDeals.length,
            overallConversion: deals.length > 0 ? (wonDeals.length / deals.length) * 100 : 0
          }
        };
      }

      case 'owner_performance': {
        const ownerData: Record<string, {
          ownerId: string;
          ownerName: string;
          totalDeals: number;
          wonDeals: number;
          lostDeals: number;
          openDeals: number;
          totalValue: number;
          wonValue: number;
        }> = {};

        deals.forEach(deal => {
          const ownerId = deal.owner_id || 'unassigned';
          const ownerName = deal.owner?.full_name || 'Nao atribuido';

          if (!ownerData[ownerId]) {
            ownerData[ownerId] = {
              ownerId,
              ownerName,
              totalDeals: 0,
              wonDeals: 0,
              lostDeals: 0,
              openDeals: 0,
              totalValue: 0,
              wonValue: 0
            };
          }

          ownerData[ownerId].totalDeals++;
          ownerData[ownerId].totalValue += deal.value || 0;

          if (deal.status === 'won') {
            ownerData[ownerId].wonDeals++;
            ownerData[ownerId].wonValue += deal.value || 0;
          } else if (deal.status === 'lost') {
            ownerData[ownerId].lostDeals++;
          } else {
            ownerData[ownerId].openDeals++;
          }
        });

        const owners = Object.values(ownerData)
          .sort((a, b) => b.wonValue - a.wonValue);

        return {
          type: 'owner_performance',
          title: 'Performance por Responsavel',
          generatedAt: now,
          data: { owners },
          summary: {
            totalOwners: owners.length,
            topPerformer: owners[0]?.ownerName || 'N/A',
            avgDealsPerOwner: owners.length > 0 ? deals.length / owners.length : 0
          }
        };
      }

      case 'deal_velocity': {
        const wonDeals = deals.filter(d => d.status === 'won');
        const velocityData = wonDeals.map(deal => {
          const created = new Date(deal.created_at);
          const updated = new Date(deal.updated_at);
          const daysToClose = Math.ceil((updated.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));

          return {
            dealId: deal.id,
            dealName: deal.name,
            value: deal.value,
            daysToClose,
            createdAt: deal.created_at,
            closedAt: deal.updated_at
          };
        });

        const avgDaysToClose = velocityData.length > 0
          ? velocityData.reduce((sum, d) => sum + d.daysToClose, 0) / velocityData.length
          : 0;

        return {
          type: 'deal_velocity',
          title: 'Velocidade de Fechamento',
          generatedAt: now,
          data: { deals: velocityData.slice(0, 20) },
          summary: {
            avgDaysToClose: Math.round(avgDaysToClose),
            fastestDeal: velocityData.length > 0
              ? Math.min(...velocityData.map(d => d.daysToClose))
              : 0,
            slowestDeal: velocityData.length > 0
              ? Math.max(...velocityData.map(d => d.daysToClose))
              : 0,
            totalClosedDeals: wonDeals.length
          }
        };
      }

      case 'win_loss_analysis': {
        const wonDeals = deals.filter(d => d.status === 'won');
        const lostDeals = deals.filter(d => d.status === 'lost');

        const lostReasons: Record<string, number> = {};
        lostDeals.forEach(deal => {
          const reason = deal.lost_reason || 'Nao especificado';
          lostReasons[reason] = (lostReasons[reason] || 0) + 1;
        });

        return {
          type: 'win_loss_analysis',
          title: 'Analise de Ganhos e Perdas',
          generatedAt: now,
          data: {
            lostReasons: Object.entries(lostReasons)
              .map(([reason, count]) => ({ reason, count }))
              .sort((a, b) => b.count - a.count)
          },
          summary: {
            wonCount: wonDeals.length,
            lostCount: lostDeals.length,
            wonValue: wonDeals.reduce((sum, d) => sum + (d.value || 0), 0),
            lostValue: lostDeals.reduce((sum, d) => sum + (d.value || 0), 0),
            winRate: (wonDeals.length + lostDeals.length) > 0
              ? (wonDeals.length / (wonDeals.length + lostDeals.length)) * 100
              : 0
          }
        };
      }

      default:
        return {
          type: reportType,
          title: 'Relatorio',
          generatedAt: now,
          data: {},
          summary: {}
        };
    }
  };

  const exportReport = (reportData: ReportData, format: 'csv' | 'json') => {
    const filename = `relatorio_${reportData.type}_${new Date().toISOString().split('T')[0]}`;

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
      downloadBlob(blob, `${filename}.json`);
    } else if (format === 'csv') {
      const csv = convertToCSV(reportData);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      downloadBlob(blob, `${filename}.csv`);
    }
  };

  const convertToCSV = (reportData: ReportData): string => {
    const lines: string[] = [];
    lines.push(`Relatorio: ${reportData.title}`);
    lines.push(`Gerado em: ${new Date(reportData.generatedAt).toLocaleString('pt-BR')}`);
    lines.push('');

    lines.push('Resumo:');
    Object.entries(reportData.summary).forEach(([key, value]) => {
      lines.push(`${key},${value}`);
    });
    lines.push('');

    const dataArray = Object.values(reportData.data)[0];
    if (Array.isArray(dataArray) && dataArray.length > 0) {
      const headers = Object.keys(dataArray[0]);
      lines.push(headers.join(','));
      dataArray.forEach((item: Record<string, unknown>) => {
        lines.push(headers.map(h => String(item[h] ?? '')).join(','));
      });
    }

    return lines.join('\n');
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return {
    reports,
    loading,
    generating,
    loadReports,
    createReport,
    updateReport,
    deleteReport,
    generateReport,
    exportReport
  };
}
