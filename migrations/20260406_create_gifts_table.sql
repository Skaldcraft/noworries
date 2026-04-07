-- 20260406_create_gifts_table.sql
-- Crear tabla gifts con la estructura real de datos

CREATE TABLE IF NOT EXISTS gifts (
    id TEXT PRIMARY KEY,
    recipient TEXT NOT NULL,
    emoji TEXT,
    tier TEXT NOT NULL,
    price_range TEXT NOT NULL,
    asin TEXT,
    product_name TEXT NOT NULL,
    justification TEXT,
    why_it_works TEXT,
    tag TEXT,
    marketplace TEXT,
    affiliate_url_format TEXT,
    image TEXT,
    search_text TEXT
);

-- Índices para filtros comunes
CREATE INDEX IF NOT EXISTS idx_gifts_recipient ON gifts(recipient);
CREATE INDEX IF NOT EXISTS idx_gifts_tier ON gifts(tier);
CREATE INDEX IF NOT EXISTS idx_gifts_price_range ON gifts(price_range);
