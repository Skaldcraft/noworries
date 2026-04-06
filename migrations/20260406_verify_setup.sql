-- 20260406_verify_setup.sql
-- Verify indexes, triggers, and test search

-- Check indexes
SELECT
    indexname,
    indexdef
FROM pg_indexes
WHERE
    tablename = 'gifts'
    AND indexname LIKE '%search%';

-- Check triggers
SELECT
    trigger_name,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE
    trigger_name LIKE '%search%';

-- Test search_text exists and has values
SELECT
    id,
    titleShort,
    search_text
FROM gifts
WHERE search_text IS NOT NULL
LIMIT 5;

-- Test full-text search with to_tsvector
SELECT
    id,
    titleShort,
    ts_rank(to_tsvector('spanish', search_text), to_tsquery('spanish', 'manta')) AS rank
FROM gifts
WHERE to_tsvector('spanish', search_text) @@ to_tsquery('spanish', 'manta')
ORDER BY rank DESC;

-- Test fuzzy search with trigram
SELECT
    id,
    titleShort,
    similarity(search_text, 'taza') AS sim
FROM gifts
WHERE search_text % 'taza'
ORDER BY sim DESC;