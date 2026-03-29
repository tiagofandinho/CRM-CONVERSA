import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../contexts/AuthContext';
import type { Pipeline, Stage, Deal, Company, Activity } from '../types';

export function useCRM() {
  const { profile } = useAuth();
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [currentPipeline, setCurrentPipeline] = useState<Pipeline | null>(null);
  const [stages, setStages] = useState<Stage[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  const organizationId = profile?.organization_id;

  const loadPipelines = useCallback(async () => {
    if (!organizationId) return;

    const { data, error } = await supabase
      .from('crm_pipelines')
      .select('*')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error loading pipelines:', error);
      return;
    }

    setPipelines(data || []);

    if (data && data.length > 0) {
      const defaultPipeline = data.find(p => p.is_default) || data[0];
      setCurrentPipeline(defaultPipeline);
    }
  }, [organizationId]);

  const loadStages = useCallback(async (pipelineId: string) => {
    const { data, error } = await supabase
      .from('crm_stages')
      .select('*')
      .eq('pipeline_id', pipelineId)
      .order('position', { ascending: true });

    if (error) {
      console.error('Error loading stages:', error);
      return;
    }

    setStages(data || []);
  }, []);

  const loadDeals = useCallback(async (pipelineId: string) => {
    const { data, error } = await supabase
      .from('crm_deals')
      .select(`
        *,
        company:crm_companies(id, name),
        contact:contacts(id, full_name, email, phone),
        owner:profiles(id, full_name, avatar_url)
      `)
      .eq('pipeline_id', pipelineId)
      .order('position', { ascending: true });

    if (error) {
      console.error('Error loading deals:', error);
      return;
    }

    const mappedData = (data || []).map(deal => ({
      ...deal,
      contact: deal.contact ? { ...deal.contact, name: deal.contact.full_name } : null
    }));

    setDeals(mappedData);
  }, []);

  const loadCompanies = useCallback(async () => {
    if (!organizationId) return;

    const { data, error } = await supabase
      .from('crm_companies')
      .select('*')
      .eq('organization_id', organizationId)
      .order('name', { ascending: true });

    if (error) {
      console.error('Error loading companies:', error);
      return;
    }

    setCompanies(data || []);
  }, [organizationId]);

  useEffect(() => {
    async function init() {
      setLoading(true);
      await loadPipelines();
      await loadCompanies();
      setLoading(false);
    }
    init();
  }, [loadPipelines, loadCompanies]);

  useEffect(() => {
    if (currentPipeline) {
      loadStages(currentPipeline.id);
      loadDeals(currentPipeline.id);
    }
  }, [currentPipeline, loadStages, loadDeals]);

  const createPipeline = async (name: string, description: string = '') => {
    if (!organizationId || !profile) return null;

    const isFirst = pipelines.length === 0;

    const { data: pipeline, error: pipelineError } = await supabase
      .from('crm_pipelines')
      .insert({
        organization_id: organizationId,
        name,
        description,
        is_default: isFirst,
        created_by: profile.id
      })
      .select()
      .single();

    if (pipelineError || !pipeline) {
      console.error('Error creating pipeline:', pipelineError);
      return null;
    }

    const defaultStages = [
      { name: 'Qualificacao', color: '#6B7280', position: 0, deal_probability: 10 },
      { name: 'Proposta', color: '#3B82F6', position: 1, deal_probability: 30 },
      { name: 'Negociacao', color: '#F59E0B', position: 2, deal_probability: 60 },
      { name: 'Fechamento', color: '#8B5CF6', position: 3, deal_probability: 90 },
      { name: 'Ganho', color: '#22C55E', position: 4, deal_probability: 100, is_won: true },
      { name: 'Perdido', color: '#EF4444', position: 5, deal_probability: 0, is_lost: true }
    ];

    const { error: stagesError } = await supabase
      .from('crm_stages')
      .insert(defaultStages.map(stage => ({
        ...stage,
        pipeline_id: pipeline.id
      })));

    if (stagesError) {
      console.error('Error creating stages:', stagesError);
    }

    await loadPipelines();
    setCurrentPipeline(pipeline);

    return pipeline;
  };

  const createDeal = async (dealData: Partial<Deal>) => {
    if (!organizationId || !currentPipeline || !profile) return null;

    const firstStage = stages.find(s => !s.is_won && !s.is_lost);
    if (!firstStage) return null;

    const maxPosition = Math.max(0, ...deals.filter(d => d.stage_id === firstStage.id).map(d => d.position));

    const { data, error } = await supabase
      .from('crm_deals')
      .insert({
        organization_id: organizationId,
        pipeline_id: currentPipeline.id,
        stage_id: dealData.stage_id || firstStage.id,
        name: dealData.name || 'Novo Negocio',
        value: dealData.value || 0,
        currency: dealData.currency || 'BRL',
        expected_close_date: dealData.expected_close_date,
        contact_id: dealData.contact_id,
        company_id: dealData.company_id,
        owner_id: dealData.owner_id || profile.id,
        position: maxPosition + 1,
        status: 'open',
        probability: firstStage.deal_probability
      })
      .select(`
        *,
        company:crm_companies(id, name),
        contact:contacts(id, full_name, email, phone),
        owner:profiles(id, full_name, avatar_url)
      `)
      .single();

    if (error) {
      console.error('Error creating deal:', error);
      return null;
    }

    const mappedData = {
      ...data,
      contact: data.contact ? { ...data.contact, name: data.contact.full_name } : null
    };

    setDeals(prev => [...prev, mappedData]);
    return mappedData;
  };

  const updateDeal = async (dealId: string, updates: Partial<Deal>) => {
    const { data, error } = await supabase
      .from('crm_deals')
      .update(updates)
      .eq('id', dealId)
      .select(`
        *,
        company:crm_companies(id, name),
        contact:contacts(id, full_name, email, phone),
        owner:profiles(id, full_name, avatar_url)
      `)
      .single();

    if (error) {
      console.error('Error updating deal:', error);
      return null;
    }

    const mappedData = {
      ...data,
      contact: data.contact ? { ...data.contact, name: data.contact.full_name } : null
    };

    setDeals(prev => prev.map(d => d.id === dealId ? mappedData : d));
    return mappedData;
  };

  const moveDeal = async (dealId: string, newStageId: string, newPosition: number) => {
    const deal = deals.find(d => d.id === dealId);
    if (!deal) return;

    const stage = stages.find(s => s.id === newStageId);
    if (!stage) return;

    const updates: Partial<Deal> = {
      stage_id: newStageId,
      position: newPosition,
      probability: stage.deal_probability
    };

    if (stage.is_won) {
      updates.status = 'won';
    } else if (stage.is_lost) {
      updates.status = 'lost';
    } else if (deal.status !== 'open') {
      updates.status = 'open';
    }

    setDeals(prev => prev.map(d => d.id === dealId ? { ...d, ...updates } : d));

    const { error } = await supabase
      .from('crm_deals')
      .update(updates)
      .eq('id', dealId);

    if (error) {
      console.error('Error moving deal:', error);
      await loadDeals(currentPipeline!.id);
    }

    if (deal.stage_id !== newStageId && profile) {
      await supabase.from('crm_deal_history').insert({
        deal_id: dealId,
        user_id: profile.id,
        action: 'stage_changed',
        old_value: { stage_id: deal.stage_id },
        new_value: { stage_id: newStageId }
      });
    }
  };

  const deleteDeal = async (dealId: string) => {
    const { error } = await supabase
      .from('crm_deals')
      .delete()
      .eq('id', dealId);

    if (error) {
      console.error('Error deleting deal:', error);
      return false;
    }

    setDeals(prev => prev.filter(d => d.id !== dealId));
    return true;
  };

  const createCompany = async (companyData: Partial<Company>) => {
    if (!organizationId || !profile) return null;

    const { data, error } = await supabase
      .from('crm_companies')
      .insert({
        organization_id: organizationId,
        name: companyData.name || 'Nova Empresa',
        domain: companyData.domain || '',
        industry: companyData.industry || '',
        size: companyData.size || '',
        phone: companyData.phone || '',
        address: companyData.address || '',
        notes: companyData.notes || '',
        owner_id: companyData.owner_id || profile.id
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating company:', error);
      return null;
    }

    setCompanies(prev => [...prev, data]);
    return data;
  };

  const getStageDeals = (stageId: string) => {
    return deals.filter(d => d.stage_id === stageId).sort((a, b) => a.position - b.position);
  };

  const getStageValue = (stageId: string) => {
    return getStageDeals(stageId).reduce((sum, deal) => sum + (deal.value || 0), 0);
  };

  return {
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
    refreshDeals: () => currentPipeline && loadDeals(currentPipeline.id)
  };
}
