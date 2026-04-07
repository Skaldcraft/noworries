-- 20260406_create_search_functions.sql
-- Funciones y trigger para generar y mantener el campo search_text

-- 0. Extensión requerida para quitar acentos
CREATE EXTENSION IF NOT EXISTS unaccent;

-- 1. Normalizar texto (minúsculas, quitar acentos, eliminar puntuación)
CREATE OR REPLACE FUNCTION normalize_text(t TEXT)
RETURNS TEXT[] LANGUAGE SQL IMMUTABLE AS $$
    SELECT string_to_array(
        regexp_replace(
            lower(unaccent(t)),               -- quita acentos
            '[^\p{L}\p{N}\s]', '', 'g'      -- elimina símbolos
        ),
        ' '
    );
$$;

-- 2. Expandir sinónimos a partir de la tabla synonyms
CREATE OR REPLACE FUNCTION explode_synonyms(terms TEXT[])
RETURNS TEXT[] LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE
    result TEXT[] := ARRAY[]::TEXT[];
    term   TEXT;
BEGIN
    FOREACH term IN ARRAY terms LOOP
        result := array_append(result, term);
        SELECT array_agg(synonym) INTO result
        FROM synonyms
        WHERE keyword = term;
    END LOOP;
    RETURN result;
END;
$$;

-- 3. Reconstruir el campo search_text para un gift_id dado
CREATE OR REPLACE FUNCTION rebuild_search_text(p_gid TEXT)
RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE
    base_words TEXT[];
    kw_words   TEXT[];
    all_words  TEXT[];
    final_txt  TEXT;
BEGIN
    -- 3.1 Obtener palabras base del regalo (product_name, recipient, justification, why_it_works)
    SELECT array_cat(
            array_cat(
                normalize_text(g.product_name),
                normalize_text(g.recipient)
            ),
            array_cat(
                normalize_text(g.justification),
                normalize_text(g.why_it_works)
            )
        )
    INTO base_words
    FROM gifts g
    WHERE g.id = p_gid;

    -- 3.2 Obtener keywords manuales asociados
    SELECT array_agg(DISTINCT keyword) INTO kw_words
    FROM gift_keywords
    WHERE gift_id = p_gid;

    -- 3.3 Unir todo y expandir sinónimos
    all_words := explode_synonyms(coalesce(base_words, ARRAY[]::TEXT[]) || coalesce(kw_words, ARRAY[]::TEXT[]));

    -- 3.4 Eliminar duplicados y volver a texto
    final_txt := array_to_string(
        (SELECT array_agg(DISTINCT w) FROM unnest(all_words) AS w),
        ' '
    );

    UPDATE gifts SET search_text = final_txt WHERE id = p_gid;
END;
$$;

-- 4. Trigger para gifts (INSERT/UPDATE — solo NEW existe)
CREATE OR REPLACE FUNCTION tg_rebuild_gifts_search()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    PERFORM rebuild_search_text(NEW.id);
    RETURN NEW;
END;
$$;

-- 5. Trigger para gift_keywords (INSERT/UPDATE/DELETE — OLD existe en DELETE, NEW en los demás)
CREATE OR REPLACE FUNCTION tg_rebuild_keywords_search()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_gift_id TEXT;
BEGIN
    v_gift_id := COALESCE(NEW.gift_id, OLD.gift_id);
    PERFORM rebuild_search_text(v_gift_id);
    RETURN COALESCE(NEW, OLD);
END;
$$;

-- 5.1 Trigger en gifts
DROP TRIGGER IF EXISTS trg_gifts_search ON gifts;
CREATE TRIGGER trg_gifts_search
AFTER INSERT OR UPDATE OF product_name, recipient, justification, why_it_works ON gifts
FOR EACH ROW EXECUTE FUNCTION tg_rebuild_gifts_search();

-- 5.2 Trigger en gift_keywords
DROP TRIGGER IF EXISTS trg_keywords_search ON gift_keywords;
CREATE TRIGGER trg_keywords_search
AFTER INSERT OR UPDATE OR DELETE ON gift_keywords
FOR EACH ROW EXECUTE FUNCTION tg_rebuild_keywords_search();

-- 5.3 Función de trigger para synonyms: recalcula search_text de todos los gifts
CREATE OR REPLACE FUNCTION tg_rebuild_all_gifts_search()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    g_id TEXT;
BEGIN
    FOR g_id IN SELECT id FROM gifts LOOP
        PERFORM rebuild_search_text(g_id);
    END LOOP;
    RETURN NULL; -- FOR EACH STATEMENT, no hay fila NEW/OLD
END;
$$;

-- 5.4 Trigger en synonyms (cambia todo en cada actualización)
DROP TRIGGER IF EXISTS trg_synonyms_search ON synonyms;
CREATE TRIGGER trg_synonyms_search
AFTER INSERT OR UPDATE OR DELETE ON synonyms
FOR EACH STATEMENT EXECUTE FUNCTION tg_rebuild_all_gifts_search();
