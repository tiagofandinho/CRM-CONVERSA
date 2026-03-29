import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface ABTestConfig {
  testId: string;
  variants: { id: string; name: string; config: Record<string, unknown> }[];
  trafficSplit: Record<string, number>;
}

interface ABTestResult {
  variant: string;
  config: Record<string, unknown>;
  trackEvent: (eventType: string, eventData?: Record<string, unknown>) => void;
}

const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem('ab_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('ab_session_id', sessionId);
  }
  return sessionId;
};

const getVariantFromStorage = (testId: string): string | null => {
  return localStorage.getItem(`ab_variant_${testId}`);
};

const setVariantInStorage = (testId: string, variant: string): void => {
  localStorage.setItem(`ab_variant_${testId}`, variant);
};

const selectVariant = (trafficSplit: Record<string, number>): string => {
  const random = Math.random() * 100;
  let cumulative = 0;

  for (const [variant, percentage] of Object.entries(trafficSplit)) {
    cumulative += percentage;
    if (random < cumulative) {
      return variant;
    }
  }

  return Object.keys(trafficSplit)[0] || 'control';
};

export function useABTest(component: string): ABTestResult | null {
  const { profile } = useAuth();
  const [result, setResult] = useState<ABTestResult | null>(null);

  const trackEvent = useCallback(async (
    testId: string,
    variant: string,
    eventType: string,
    eventData?: Record<string, unknown>
  ) => {
    try {
      await supabase.from('crm_ab_test_results').insert({
        test_id: testId,
        user_id: profile?.id,
        session_id: getSessionId(),
        variant,
        event_type: eventType,
        event_data: eventData || {}
      });
    } catch (error) {
      console.error('Error tracking AB test event:', error);
    }
  }, [profile?.id]);

  useEffect(() => {
    async function loadTest() {
      if (!profile?.organization_id) return;

      const { data: test, error } = await supabase
        .from('crm_ab_tests')
        .select('*')
        .eq('organization_id', profile.organization_id)
        .eq('component', component)
        .eq('status', 'running')
        .maybeSingle();

      if (error || !test) {
        setResult(null);
        return;
      }

      let selectedVariant = getVariantFromStorage(test.id);

      if (!selectedVariant) {
        selectedVariant = selectVariant(test.traffic_split);
        setVariantInStorage(test.id, selectedVariant);
      }

      const variantConfig = test.variants.find(
        (v: { id: string }) => v.id === selectedVariant
      )?.config || {};

      setResult({
        variant: selectedVariant,
        config: variantConfig,
        trackEvent: (eventType: string, eventData?: Record<string, unknown>) => {
          trackEvent(test.id, selectedVariant!, eventType, eventData);
        }
      });

      trackEvent(test.id, selectedVariant, 'impression');
    }

    loadTest();
  }, [profile?.organization_id, component, trackEvent]);

  return result;
}

export function useABTestAdmin() {
  const { profile } = useAuth();
  const [tests, setTests] = useState<ABTestConfig[]>([]);
  const [loading, setLoading] = useState(false);

  const loadTests = useCallback(async () => {
    if (!profile?.organization_id) return;

    setLoading(true);

    const { data, error } = await supabase
      .from('crm_ab_tests')
      .select('*')
      .eq('organization_id', profile.organization_id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setTests(data.map(t => ({
        testId: t.id,
        variants: t.variants,
        trafficSplit: t.traffic_split
      })));
    }

    setLoading(false);
  }, [profile?.organization_id]);

  const createTest = async (config: {
    name: string;
    component: string;
    variants: { id: string; name: string; config: Record<string, unknown> }[];
    trafficSplit: Record<string, number>;
    goalMetric: string;
  }) => {
    if (!profile?.organization_id) return null;

    const { data, error } = await supabase
      .from('crm_ab_tests')
      .insert({
        organization_id: profile.organization_id,
        name: config.name,
        component: config.component,
        variants: config.variants,
        traffic_split: config.trafficSplit,
        goal_metric: config.goalMetric,
        status: 'draft',
        created_by: profile.id
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating AB test:', error);
      return null;
    }

    await loadTests();
    return data;
  };

  const startTest = async (testId: string) => {
    const { error } = await supabase
      .from('crm_ab_tests')
      .update({ status: 'running', start_date: new Date().toISOString() })
      .eq('id', testId);

    if (!error) await loadTests();
    return !error;
  };

  const stopTest = async (testId: string, winnerVariant?: string) => {
    const { error } = await supabase
      .from('crm_ab_tests')
      .update({
        status: 'completed',
        end_date: new Date().toISOString(),
        winner_variant: winnerVariant
      })
      .eq('id', testId);

    if (!error) await loadTests();
    return !error;
  };

  const getTestResults = async (testId: string) => {
    const { data, error } = await supabase
      .from('crm_ab_test_results')
      .select('*')
      .eq('test_id', testId);

    if (error) {
      console.error('Error fetching test results:', error);
      return null;
    }

    const results: Record<string, {
      impressions: number;
      conversions: number;
      conversionRate: number;
      events: Record<string, number>;
    }> = {};

    data.forEach(result => {
      if (!results[result.variant]) {
        results[result.variant] = {
          impressions: 0,
          conversions: 0,
          conversionRate: 0,
          events: {}
        };
      }

      results[result.variant].events[result.event_type] =
        (results[result.variant].events[result.event_type] || 0) + 1;

      if (result.event_type === 'impression') {
        results[result.variant].impressions++;
      } else if (result.event_type === 'conversion') {
        results[result.variant].conversions++;
      }
    });

    Object.values(results).forEach(variant => {
      variant.conversionRate = variant.impressions > 0
        ? (variant.conversions / variant.impressions) * 100
        : 0;
    });

    return results;
  };

  return {
    tests,
    loading,
    loadTests,
    createTest,
    startTest,
    stopTest,
    getTestResults
  };
}
