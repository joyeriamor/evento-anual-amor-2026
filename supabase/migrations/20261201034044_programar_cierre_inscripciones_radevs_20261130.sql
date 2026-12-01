CREATE FUNCTION public.cerrar_altas_radevs_20261130()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $func$
BEGIN
 IF NEW.evento_id='43e67bda-d19d-4c0e-a639-e85f2d62f294'::uuid THEN
  RAISE EXCEPTION 'INSCRIPCIONES_CERRADAS: Las inscripciones para RADEV’S cerraron el 30 de noviembre de 2026 a las 11:59 p. m. (hora de México).' USING ERRCODE='P0001';
 END IF;
 RETURN NEW;
END $func$;
REVOKE ALL ON FUNCTION public.cerrar_altas_radevs_20261130() FROM PUBLIC,anon,authenticated;

SELECT cron.schedule('fiestaanual26-cerrar-radevs-20261130-2359','* * * * *',$job$
DO $cierre$
BEGIN
 IF clock_timestamp() >= TIMESTAMPTZ '2026-11-30 23:59:00 America/Mexico_City' THEN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid='public.registros'::regclass AND tgname='altas_radevs_cerradas_20261130') THEN
   CREATE TRIGGER altas_radevs_cerradas_20261130
    BEFORE INSERT ON public.registros FOR EACH ROW
    WHEN (NEW.evento_id='43e67bda-d19d-4c0e-a639-e85f2d62f294'::uuid)
    EXECUTE FUNCTION public.cerrar_altas_radevs_20261130();
  END IF;
  PERFORM cron.unschedule('fiestaanual26-cerrar-radevs-20261130-2359');
 END IF;
END $cierre$;
$job$);
