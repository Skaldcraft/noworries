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
            '[^[:alnum:][:space:]]', '', 'g'   -- elimina símbolos (regex compatible con PostgreSQL)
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
    intent_txt TEXT;
    intent_words TEXT[];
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

    -- 3.3 Añadir lenguaje natural de intención de búsqueda (quien/ocasión/valor)
    SELECT concat_ws(' ',
        'regalo rapido sin estres',
        CASE
            WHEN g.price_range = 'under15' THEN 'regalo barato pero resulton detalle economico'
            WHEN g.price_range = '15-35' THEN 'detalle practico de presupuesto medio'
            WHEN g.price_range = '35-70' THEN 'regalo especial sin pasarse de precio'
            WHEN g.price_range = '70-150' THEN 'regalo potente para ocasion importante'
            ELSE 'regalo util'
        END,
        CASE
            WHEN lower(g.recipient) LIKE '%amigo invisible%' THEN 'amigo invisible ultima hora detalle de compromiso'
            WHEN lower(g.recipient) LIKE '%mama%' THEN 'regalo para madre regalo para mama'
            WHEN lower(g.recipient) LIKE '%papa%' THEN 'regalo para padre regalo para papa'
            WHEN lower(g.recipient) LIKE '%abuel%' THEN 'regalo para abuelos personas mayores'
            WHEN lower(g.recipient) LIKE '%pareja%' THEN 'regalo para pareja aniversario romantico'
            ELSE 'regalo por perfil concreto'
        END,
        CASE
            WHEN g.tier = 'occasion' THEN 'cumpleanos navidad celebracion despedida'
            WHEN g.tier = 'personality' THEN 'aficiones estilo de vida gusto personal'
            ELSE 'regalo para persona concreta'
        END
    ) INTO intent_txt
    FROM gifts g
    WHERE g.id = p_gid;

    intent_words := normalize_text(coalesce(intent_txt, ''));

    -- 3.4 Unir todo y expandir sinónimos
    all_words := explode_synonyms(
        coalesce(base_words, ARRAY[]::TEXT[])
        || coalesce(kw_words, ARRAY[]::TEXT[])
        || coalesce(intent_words, ARRAY[]::TEXT[])
    );

    -- 3.5 Eliminar duplicados y volver a texto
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
