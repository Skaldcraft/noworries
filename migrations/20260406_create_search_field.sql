-- 20260406_create_search_field.sql
-- Campo dedicado para búsqueda optimizada

-- 1. Agregar campo search_text a la tabla gifts
ALTER TABLE gifts ADD COLUMN IF NOT EXISTS search_text TEXT;

-- 2. Crear índice GIN para búsqueda de texto completo
CREATE INDEX IF NOT EXISTS idx_search_text ON gifts USING GIN (to_tsvector('spanish', search_text));

-- 3. Índice trigram para búsqueda difusa (Fuzzy Search)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS idx_search_text_trgm ON gifts USING GIN (search_text gin_trgm_ops);