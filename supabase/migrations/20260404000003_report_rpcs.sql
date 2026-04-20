-- ============================================================
-- Report RPCs — Conversa CRM Phase 1
-- All RPCs enforce organization_id scope internally
-- ============================================================

-- --------------------------------------------------------
-- 1. Conversation Volume
-- Returns: date, channel_type, count
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION get_conversation_volume(
  org_id  UUID,
  start_date DATE,
  end_date   DATE
)
RETURNS TABLE(
  date         DATE,
  channel_type TEXT,
  count        BIGINT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    date_trunc('day', c.created_at)::DATE AS date,
    COALESCE(ch.type, 'unknown')          AS channel_type,
    COUNT(*)                              AS count
  FROM conversations c
  LEFT JOIN channels ch ON ch.id = c.channel_id
  WHERE
    c.organization_id = org_id
    AND c.created_at >= start_date
    AND c.created_at <  end_date + INTERVAL '1 day'
  GROUP BY 1, 2
  ORDER BY 1 ASC;
$$;

GRANT EXECUTE ON FUNCTION get_conversation_volume(UUID, DATE, DATE) TO authenticated;


-- --------------------------------------------------------
-- 2. Agent Performance
-- Returns per-agent metrics for a date range
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION get_agent_performance(
  org_id      UUID,
  start_date  DATE,
  end_date    DATE
)
RETURNS TABLE(
  agent_id                     UUID,
  full_name                    TEXT,
  conversations_handled        BIGINT,
  avg_first_response_minutes   NUMERIC,
  avg_resolution_minutes       NUMERIC,
  sla_met_rate                 NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.id                                                           AS agent_id,
    p.full_name,
    COUNT(c.id)                                                    AS conversations_handled,
    AVG(
      EXTRACT(EPOCH FROM (
        first_msg.created_at - c.created_at
      )) / 60
    )                                                              AS avg_first_response_minutes,
    AVG(
      CASE WHEN c.status IN ('resolved', 'closed')
        THEN EXTRACT(EPOCH FROM (c.updated_at - c.created_at)) / 60
      END
    )                                                              AS avg_resolution_minutes,
    NULL::NUMERIC                                                  AS sla_met_rate
  FROM conversations c
  JOIN profiles p ON p.id = c.assigned_to
  LEFT JOIN LATERAL (
    SELECT created_at
    FROM messages
    WHERE conversation_id = c.id
      AND sender_type = 'agent'
    ORDER BY created_at ASC
    LIMIT 1
  ) first_msg ON TRUE
  WHERE
    c.organization_id = org_id
    AND p.organization_id = org_id
    AND c.created_at >= start_date
    AND c.created_at <  end_date + INTERVAL '1 day'
  GROUP BY p.id, p.full_name
  ORDER BY conversations_handled DESC;
$$;

GRANT EXECUTE ON FUNCTION get_agent_performance(UUID, DATE, DATE) TO authenticated;


-- --------------------------------------------------------
-- 3. Pipeline Metrics
-- Returns per-stage deal counts, values, won/lost
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION get_pipeline_metrics(
  org_id       UUID,
  pipeline_id  UUID,
  start_date   DATE,
  end_date     DATE
)
RETURNS TABLE(
  stage_id         UUID,
  stage_name       TEXT,
  stage_color      TEXT,
  deal_count       BIGINT,
  total_value      NUMERIC,
  won_count        BIGINT,
  lost_count       BIGINT,
  conversion_rate  NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    ps.id                                                          AS stage_id,
    ps.name                                                        AS stage_name,
    ps.color                                                       AS stage_color,
    COUNT(d.id)                                                    AS deal_count,
    COALESCE(SUM(d.value), 0)                                      AS total_value,
    COUNT(d.id) FILTER (WHERE d.outcome = 'won')                   AS won_count,
    COUNT(d.id) FILTER (WHERE d.outcome = 'lost')                  AS lost_count,
    CASE WHEN COUNT(d.id) > 0
      THEN COUNT(d.id) FILTER (WHERE d.outcome = 'won')::NUMERIC
           / COUNT(d.id)
    END                                                            AS conversion_rate
  FROM pipeline_stages ps
  LEFT JOIN deals d ON
    d.stage_id = ps.id
    AND d.organization_id = org_id
    AND d.is_deleted = FALSE
    AND d.created_at >= start_date
    AND d.created_at <  end_date + INTERVAL '1 day'
  WHERE
    ps.pipeline_id = get_pipeline_metrics.pipeline_id
  GROUP BY ps.id, ps.name, ps.color, ps."order"
  ORDER BY ps."order" ASC;
$$;

GRANT EXECUTE ON FUNCTION get_pipeline_metrics(UUID, UUID, DATE, DATE) TO authenticated;
