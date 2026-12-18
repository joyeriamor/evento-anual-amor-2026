DO $$
DECLARE f record; nueva text; cantidad int := 0;
BEGIN
 FOR f IN SELECT oid,pg_get_functiondef(oid) AS definicion FROM pg_proc
 WHERE pronamespace='public'::regnamespace AND proname IN ('bandejas_admin_paginadas','bandejas_admin_chiapas_paginadas') AND pronargs=5
 LOOP
  IF f.definicion LIKE '%r.grupo_ruta AS grupo_ruta%' THEN CONTINUE; END IF;
  IF (length(f.definicion)-length(replace(f.definicion,'r.id AS registro_id,','')))/length('r.id AS registro_id,') <> 2 THEN RAISE EXCEPTION 'Definicion inesperada'; END IF;
  nueva := replace(f.definicion,'r.id AS registro_id,','r.id AS registro_id, r.grupo_ruta AS grupo_ruta,');
  EXECUTE nueva;
  cantidad := cantidad + 1;
 END LOOP;
 IF cantidad <> 2 THEN RAISE EXCEPTION 'Se esperaban dos funciones'; END IF;
END $$;
