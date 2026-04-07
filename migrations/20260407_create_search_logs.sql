-- 20260407_create_search_logs.sql
-- Registro de eventos de búsqueda para analítica de uso real

CREATE TABLE IF NOT EXISTS search_logs (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    query_text TEXT NOT NULL,
    normalized_query TEXT NOT NULL,
    tier_filter TEXT,
    price_range_filter TEXT,
    recipient_filter TEXT,
    returned_count INTEGER NOT NULL DEFAULT 0,
    total_count INTEGER NOT NULL DEFAULT 0,
    has_results BOOLEAN NOT NULL DEFAULT FALSE,
    response_ms INTEGER,
    client_session TEXT,
    request_path TEXT,
    source TEXT,
    ip_anonymized TEXT,
    user_agent TEXT
);

CREATE INDEX IF NOT EXISTS idx_search_logs_created_at ON search_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_search_logs_normalized_query ON search_logs (normalized_query);
CREATE INDEX IF NOT EXISTS idx_search_logs_has_results ON search_logs (has_results);
CREATE INDEX IF NOT EXISTS idx_search_logs_filters ON search_logs (tier_filter, price_range_filter, recipient_filter);
CREATE INDEX IF NOT EXISTS idx_search_logs_no_results ON search_logs (created_at DESC, normalized_query)
WHERE has_results = FALSE;
