-- 20260406_create_keywords_synonyms.sql
-- Tablas para keywords manuales y sinónimos

-- 1. Tabla de keywords manuales por producto
CREATE TABLE IF NOT EXISTS gift_keywords (
    id SERIAL PRIMARY KEY,
    gift_id TEXT NOT NULL REFERENCES gifts(id) ON DELETE CASCADE,
    keyword TEXT NOT NULL
);

-- 2. Índices en gift_keywords para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_gift_keywords_gift_id ON gift_keywords (gift_id);
CREATE INDEX IF NOT EXISTS idx_gift_keywords_keyword ON gift_keywords (keyword);

-- 3. Diccionario de sinónimos (1→n)
CREATE TABLE IF NOT EXISTS synonyms (
    id SERIAL PRIMARY KEY,
    keyword TEXT NOT NULL,
    synonym TEXT NOT NULL
);

-- 4. Índices en sinónimos
CREATE INDEX IF NOT EXISTS idx_synonyms_keyword ON synonyms (keyword);
CREATE INDEX IF NOT EXISTS idx_synonyms_synonym ON synonyms (synonym);

-- 5. Restricción para evitar duplicados
DO $$
BEGIN
    -- Si ya existe una UNIQUE sobre (keyword, synonym), no hacemos nada.
    IF EXISTS (
        SELECT 1
        FROM pg_constraint c
        WHERE c.conrelid = 'synonyms'::regclass
          AND c.contype = 'u'
          AND pg_get_constraintdef(c.oid) = 'UNIQUE (keyword, synonym)'
    ) THEN
        RETURN;
    END IF;

    -- Si el nombre uq_keyword_synonym ya está tomado por otra relación, usamos uno alternativo.
    IF EXISTS (
        SELECT 1
        FROM pg_class
        WHERE relname = 'uq_keyword_synonym'
    ) THEN
        ALTER TABLE synonyms
            ADD CONSTRAINT uq_synonyms_keyword_synonym UNIQUE (keyword, synonym);
    ELSE
        ALTER TABLE synonyms
            ADD CONSTRAINT uq_keyword_synonym UNIQUE (keyword, synonym);
    END IF;
END;
$$;
