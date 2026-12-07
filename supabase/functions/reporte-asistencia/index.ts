import { serveEvento } from '../_shared/evento.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.117.3';
const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
serveEvento({ roles: ['administrador'] }, async req => {
  try {
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const evento = req.headers.get('x-evento-autorizado')!;
    const filas = [];
    for (let desde = 0; ; desde += 500) {
      const { data, error } = await db.from('registros').select('id,folio,grupo_ruta,promotoras(nombres,apellidos,telefono_whatsapp,tipo_participante),asesores(nombre),invitaciones(id,estado,emitida_at,accesos(ingresado_at))')
        .eq('evento_id', evento).eq('es_prueba', false).order('id').range(desde, desde + 499);
      if (error) throw error;
      for (const r of data || []) {
        if (!r.invitaciones?.some(i => i.emitida_at)) continue;
        const p = Array.isArray(r.promotoras) ? r.promotoras[0] : r.promotoras;
        const a = Array.isArray(r.asesores) ? r.asesores[0] : r.asesores;
        const entradas = r.invitaciones.flatMap(i => i.accesos || []).map(a => a.ingresado_at).sort();
        const empleado = /EMPLEAD/i.test(a?.nombre || '');
        filas.push({ folio: r.folio, nombre: [p?.nombres,p?.apellidos].filter(Boolean).join(' '), tipo: empleado ? 'Empleado' : p?.tipo_participante === 'promotora' ? 'Promotor' : p?.tipo_participante === 'vendedora' ? 'Vendedor' : 'Sin tipo', telefono: p?.telefono_whatsapp || '', asesor: a?.nombre || '', grupo: r.grupo_ruta || '', asistio: entradas.length ? 'Sí' : 'No', ingreso: entradas[0] || '' });
      }
      if (!data || data.length < 500) break;
    }
    filas.sort((a,b) => a.nombre.localeCompare(b.nombre,'es'));
    return new Response(JSON.stringify({ok:true,filas}),{headers});
  } catch { return new Response(JSON.stringify({ok:false,error:'No se pudo obtener el reporte completo de asistencia'}),{status:500,headers}); }
});
