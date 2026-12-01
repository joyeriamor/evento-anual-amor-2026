-- SOLO ejecutar con autorización expresa para cancelar el cierre o reabrir altas.
BEGIN;
SELECT cron.unschedule(jobid) FROM cron.job
WHERE jobname='fiestaanual26-cerrar-radevs-20261130-2359';
DROP TRIGGER IF EXISTS altas_radevs_cerradas_20261130 ON public.registros;
DROP FUNCTION IF EXISTS public.cerrar_altas_radevs_20261130();
COMMIT;
