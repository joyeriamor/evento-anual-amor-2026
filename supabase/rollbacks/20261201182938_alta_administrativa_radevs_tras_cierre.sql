-- Retirar primero el formulario y la Edge administrativa. Conserva todas las altas y el cierre público.
BEGIN;
CREATE OR REPLACE FUNCTION public.cerrar_altas_radevs_20261130()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $func$
BEGIN
 IF NEW.evento_id='43e67bda-d19d-4c0e-a639-e85f2d62f294'::uuid THEN
  RAISE EXCEPTION 'INSCRIPCIONES_CERRADAS: Las inscripciones para RADEV’S cerraron el 30 de noviembre de 2026 a las 11:59 p. m. (hora de México).' USING ERRCODE='P0001';
 END IF;
 RETURN NEW;
END $func$;
REVOKE ALL ON FUNCTION public.cerrar_altas_radevs_20261130() FROM PUBLIC,anon,authenticated;


DROP FUNCTION public.crear_registro_admin_radevs(uuid,uuid,text,text,text,text,text,text,text,text,text,integer,boolean);
COMMIT;
