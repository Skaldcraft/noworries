-- 20260406_populate_data.sql
-- Sample data for gift_keywords, synonyms, and initial search_text

-- Sample gifts (3 products)
INSERT INTO gifts (id, titleShort, product_name, description) VALUES
  ('gift-1', 'Manta de algodón', 'Manta de algodón', 'Manta de algodón de 100% algodón, ideal para el invierno'),
  ('gift-2', 'Taza de café', 'Taza de café', 'Taza de café de cerámica con diseño moderno'),
  ('gift-3', 'Libro de cocina', 'Libro de cocina', 'Libro de cocina con recetas caseras y técnicas');

-- Sample gift_keywords (5 keywords per gift)
INSERT INTO gift_keywords (gift_id, keyword) VALUES
  ('gift-1', 'manta'),
  ('gift-1', 'colcha'),
  ('gift-1', 'cubrecama'),
  ('gift-1', 'regalo para invierno'),
  ('gift-1', 'hogar'),
  ('gift-2', 'taza de café'),
  ('gift-2', 'café'),
  ('gift-2', 'bebida caliente'),
  ('gift-2', 'regalo de café'),
  ('gift-3', 'libro de cocina'),
  ('gift-3', 'recetas caseras'),
  ('gift-3', 'libro de cocina'),
  ('gift-3', 'recetas para cocinar');

-- Sample synonyms (1:1 mapping)
INSERT INTO synonyms (keyword, synonym) VALUES
  ('manta', 'colcha'),
  ('colcha', 'manta'),
  ('taza', 'taza de café'),
  ('libro', 'libro de cocina');

-- Sample search_text for each gift (using normalize_text + explode_synonyms)
UPDATE gifts
SET search_text = array_to_string(
  array_agg(DISTINCT normalize_text(g.titleShort || ' ' || g.product_name || ' ' || g.description || ' ' || string_agg(k.keyword, ' '))),
  ' '
);

-- Sample query to test search functionality
SELECT * FROM gifts
WHERE to_tsvector('spanish', search_text) @@ to_tsquery('spanish', 'manta & cubrec