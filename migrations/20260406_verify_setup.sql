-- 20260406_verify_setup.sql
-- Verificar índices, triggers y probar búsqueda

-- Revisar índices
SELECT
    indexname,
    indexdef
FROM pg_indexes
WHERE
    tablename = 'gifts'
    AND indexname LIKE '%search%';

-- Revisar triggers
SELECT
    trigger_name,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE
    trigger_name LIKE '%gifts%'
    OR trigger_name LIKE '%keywords%'
    OR trigger_name LIKE '%synonyms%';

-- Verificar que search_text tiene valores
SELECT
    id,
    product_name,
    search_text
FROM gifts
WHERE search_text IS NOT NULL
LIMIT 5;

-- Prueba de búsqueda full-text con to_tsvector
SELECT
    id,
    product_name,
    ts_rank(to_tsvector('spanish', search_text), to_tsquery('spanish', 'manta')) AS rank
FROM gifts
WHERE to_tsvector('spanish', search_text) @@ to_tsquery('spanish', 'manta')
ORDER BY rank DESC;

-- Prueba de búsqueda difusa con trigram
SELECT
    id,
    product_name,
    similarity(search_text, 'taza') AS sim
FROM gifts
WHERE search_text % 'taza'
ORDER BY sim DESC;

-- Conteo total de regalos
SELECT COUNT(*) FROM gifts;
