-- Alta administrativa REAL de RADEV’S, sin reabrir el formulario público.
CREATE FUNCTION public.crear_registro_admin_radevs(
 p_evento_id uuid,p_asesor_id uuid,p_nombres text,p_apellidos text,p_estado_residencia text,
 p_whatsapp text,p_tipo_participante text,p_grupo_ruta text,p_foto_path text,
 p_comprobante_path text,p_cuenta_destino text,p_max_registros integer DEFAULT NULL,
 p_acepta_whatsapp boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $f$
DECLARE v_uid uuid:=auth.uid(); v_resultado jsonb;
 v_rol text:=coalesce(current_setting('request.jwt.claim.role',true),'');
 v_actor text:=coalesce(current_setting('app.alta_admin_radevs',true),'');
 v_prueba text:=coalesce(current_setting('app.modo_prueba_admin',true),'');
BEGIN
 IF p_evento_id IS DISTINCT FROM '43e67bda-d19d-4c0e-a639-e85f2d62f294'::uuid
 OR auth.role() IS DISTINCT FROM 'authenticated'
 OR v_uid IS NULL OR NOT EXISTS(
  SELECT 1 FROM public.usuarios u JOIN public.usuarios_eventos ue ON ue.usuario_id=u.id
  WHERE u.id=v_uid AND u.activo IS TRUE AND u.rol='administrador'
  AND ue.evento_id='43e67bda-d19d-4c0e-a639-e85f2d62f294'::uuid AND ue.activo IS TRUE)
 THEN RAISE EXCEPTION 'Administrador sin permiso activo de RADEVS' USING ERRCODE='42501'; END IF;
 -- Contexto interno local a esta llamada. No recibe administrador ni flags de autorización del cliente.
 -- Se conserva el subject validado; solo se delega al contrato interno existente y se restaura el contexto.
 PERFORM set_config('app.alta_admin_radevs',v_uid::text,true);
 PERFORM set_config('app.modo_prueba_admin','no',true);
 PERFORM set_config('request.jwt.claim.role','service_role',true);
 v_resultado:=public.crear_registro_publico_v4(p_evento_id,p_asesor_id,p_nombres,p_apellidos,
  p_estado_residencia,p_whatsapp,p_tipo_participante,p_grupo_ruta,p_foto_path,
  p_comprobante_path,p_cuenta_destino,p_max_registros,p_acepta_whatsapp);
 PERFORM set_config('request.jwt.claim.role',v_rol,true);
 PERFORM set_config('app.alta_admin_radevs',v_actor,true);
 PERFORM set_config('app.modo_prueba_admin',v_prueba,true);
 RETURN v_resultado;
EXCEPTION WHEN OTHERS THEN
 PERFORM set_config('request.jwt.claim.role',v_rol,true);
 PERFORM set_config('app.alta_admin_radevs',v_actor,true);
 PERFORM set_config('app.modo_prueba_admin',v_prueba,true);
 RAISE;
END $f$;
REVOKE ALL ON FUNCTION public.crear_registro_admin_radevs(uuid,uuid,text,text,text,text,text,text,text,text,text,integer,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.crear_registro_admin_radevs(uuid,uuid,text,text,text,text,text,text,text,text,text,integer,boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.cerrar_altas_radevs_20261130()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $f$
BEGIN
 IF NEW.evento_id='43e67bda-d19d-4c0e-a639-e85f2d62f294'::uuid AND NOT (
  auth.uid() IS NOT NULL AND
  coalesce(current_setting('app.alta_admin_radevs',true),'')=auth.uid()::text AND
  EXISTS(SELECT 1 FROM public.usuarios u JOIN public.usuarios_eventos ue ON ue.usuario_id=u.id
   WHERE u.id=auth.uid() AND u.activo IS TRUE AND u.rol='administrador'
   AND ue.activo IS TRUE AND ue.evento_id=NEW.evento_id))
 THEN RAISE EXCEPTION 'INSCRIPCIONES_CERRADAS: El registro público de RADEV’S está cerrado.' USING ERRCODE='P0001'; END IF;
 RETURN NEW;
END $f$;
REVOKE ALL ON FUNCTION public.cerrar_altas_radevs_20261130() FROM PUBLIC,anon,authenticated;
