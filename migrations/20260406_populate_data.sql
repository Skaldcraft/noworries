-- 20260406_populate_data.sql
-- Datos iniciales: sinónimos y keywords de ejemplo

-- Sinónimos (bidi)
INSERT INTO synonyms (keyword, synonym) VALUES
  ('manta', 'colcha'),
  ('colcha', 'manta'),
  ('taza', 'taza de café'),
  ('libro', 'libro de cocina'),
  ('regalo', 'detalle'),
  ('detalle', 'regalo'),
  ('amigo', 'compañero'),
  ('compañero', 'amigo'),
  ('pareja', 'novio'),
  ('novio', 'pareja')
ON CONFLICT DO NOTHING;
