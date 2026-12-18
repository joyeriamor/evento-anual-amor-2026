import { invocarEvento } from '../lib/evento';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, Search, ChevronLeft, ChevronRight, TicketCheck, CreditCard } from 'lucide-react';
import { supabase } from '../lib/supabase';
import DetalleParticipante from './DetalleParticipante';

type Tipo = 'pagos' | 'invitaciones';
type EstadoEnvioManual = 'todas' | 'enviadas' | 'por_enviar';
type Fila = {
  registro_id: string; folio: string; nombre: string; telefono: string; asesor: string;
  registro_estado: string; exento_pago: boolean; pago_id?: string; pago_estado?: string;
  importe?: number | null; referencia?: string | null; invitacion_id?: string | null;
  grupo_ruta?: string | null;
  tipo_participante?: string | null;
  whatsapp_enviada_manual?: boolean;
  invitacion_estado?: string; fecha?: string | null;
};
type Respuesta = { ok: boolean; error?: string; total: number; pagina: number; limite: number; registros: Fila[]; limitado?: boolean };
const primary: React.CSSProperties = { background: '#a33460', color: 'white', border: 0, padding: '10px 14px', borderRadius: 10, cursor: 'pointer', fontWeight: 600 };
const secondary: React.CSSProperties = { ...primary, background: 'white', color: '#a33460', border: '1px solid #edc4d3' };
const date = (v?: string | null) => v ? new Date(v).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
export default function BandejaAdmin({ tipo }: { tipo: Tipo }) {
  const [filas, setFilas] = useState<Fila[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [texto, setTexto] = useState('');
  const [filtro, setFiltro] = useState('');
  const [soloEmitidas, setSoloEmitidas] = useState(false);
  const [filtroEnvioManual, setFiltroEnvioManual] = useState<EstadoEnvioManual>('todas');
  const solicitudActual = useRef(0);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [seleccionado, setSeleccionado] = useState<string | null>(null);
  const [guardando, setGuardando] = useState<string | null>(null);
  const [errorMarca, setErrorMarca] = useState('');
  const [limitado, setLimitado] = useState(false);
  const cargar = useCallback(async () => {
    const solicitud = ++solicitudActual.current;
    setCargando(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.');
      const { data, error: fallo } = await invocarEvento('bandejas-admin', {
        body: { tipo, pagina, busqueda: filtro, ...(tipo === 'invitaciones' && soloEmitidas ? { solo_emitidas: true } : {}), ...(tipo === 'invitaciones' && filtroEnvioManual !== 'todas' ? { estado_envio_manual: filtroEnvioManual } : {}) },
        headers: { Authorization: `Bearer ${session.access_token}` }
      });
      const r = data as Respuesta | null;
      if (fallo || !r?.ok) throw new Error(r?.error || fallo?.message || 'No se pudo consultar la bandeja');
      if (solicitud !== solicitudActual.current) return;
      const ultimaPagina = Math.max(1, Math.ceil((r.total || 0) / 20));
      if (pagina > ultimaPagina) {
        setFilas([]); setTotal(r.total || 0); setPagina(ultimaPagina);
        return;
      }
      setFilas(r.registros || []); setTotal(r.total || 0); setLimitado(Boolean(r.limitado)); setError('');
    } catch (e) {
      if (solicitud !== solicitudActual.current) return;
      setFilas([]); setTotal(0); setLimitado(false);
      setError(e instanceof Error ? e.message : 'Error desconocido');
    } finally {
      if (solicitud === solicitudActual.current) setCargando(false);
    }
  }, [tipo, pagina, filtro, soloEmitidas, filtroEnvioManual]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Sincroniza una consulta externa y su estado de carga.
    void cargar();
    return () => { solicitudActual.current += 1; };
  }, [cargar]);

  async function marcarWhatsApp(id: string, enviada: boolean) {
    setGuardando(id);
    setErrorMarca('');
    try {
      const { data, error: fallo } = await invocarEvento('bandejas-admin', {
        body: { tipo: 'invitaciones', accion: 'marcar_whatsapp_manual', invitacion_id: id, enviada },
      });
      if (fallo || data?.ok !== true) throw new Error();
      if (filtroEnvioManual === 'todas') {
        setFilas(actuales => actuales.map(f => f.invitacion_id === id
          ? { ...f, whatsapp_enviada_manual: enviada } : f));
      } else {
        await cargar();
      }
    } catch {
      setErrorMarca('No se pudo guardar la marca de WhatsApp. Actualiza la bandeja e inténtalo de nuevo.');
    } finally {
      setGuardando(null);
    }
  }

  const pagos = tipo === 'pagos';
  const titulo = pagos ? 'Validación de pagos' : 'Invitaciones QR';
  return <section style={{ color: '#493640' }}>
    <h2 style={{ color: '#a33460', display: 'flex', alignItems: 'center', gap: 10 }}>{pagos ? <CreditCard /> : <TicketCheck />}{titulo}</h2>
    <p style={{ color: '#786770' }}>{pagos ? 'Bandeja exclusiva de comprobantes pendientes o en revisión. Abre la ficha para aprobar o rechazar.' : 'Estado de las invitaciones por participante. Abre su ficha para gestionar recuperación o reemisión de forma segura.'}</p>
    <div style={{ background: 'white', border: '1px solid #f0d5df', borderRadius: 18, padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div><strong style={{ color: '#a33460', fontSize: 28 }}>{total}</strong><div style={{ color: '#786770' }}>{pagos ? 'Comprobantes por revisar' : filtroEnvioManual === 'enviadas' ? 'Invitaciones enviadas' : filtroEnvioManual === 'por_enviar' ? 'Invitaciones por enviar' : 'Participantes'}</div></div>
        <button type="button" style={secondary} disabled={cargando || guardando !== null} onClick={() => void cargar()}><RefreshCw size={15} style={{ verticalAlign: 'middle' }} /> Actualizar</button>
      </div>
      <form onSubmit={e => { e.preventDefault(); if (guardando !== null) return; setPagina(1); setFiltro(texto.trim()); }} style={{ display: 'flex', gap: 10, margin: '18px 0', flexWrap: 'wrap' }}>
        <input aria-label="Buscar" placeholder="Nombre, folio, WhatsApp o asesor" value={texto} onChange={e => setTexto(e.target.value)} style={{ flex: '1 1 240px', minWidth: 0, padding: 12, border: '1px solid #edc4d3', borderRadius: 10 }} />
        {!pagos && (
          <select
            aria-label="Estado de invitación"
            disabled={guardando !== null}
            value={soloEmitidas ? 'emitidas' : 'todas'}
            onChange={e => {
              setFilas([]); setTotal(0); setCargando(true);
              setPagina(1); setSoloEmitidas(e.target.value === 'emitidas');
            }}
            style={secondary}
          >
            <option value="todas">Todas las invitaciones</option>
            <option value="emitidas">Emitidas</option>
          </select>
        )}
        {!pagos && (
          <select
            aria-label="Estado de envío por WhatsApp"
            disabled={guardando !== null}
            value={filtroEnvioManual}
            onChange={e => {
              setFilas([]); setTotal(0); setCargando(true);
              setPagina(1); setFiltroEnvioManual(e.target.value as EstadoEnvioManual);
            }}
            style={secondary}
          >
            <option value="todas">Todos los envíos</option>
            <option value="por_enviar">Por enviar</option>
            <option value="enviadas">Enviadas</option>
          </select>
        )}
        <button type="submit" style={primary}><Search size={15} style={{ verticalAlign: 'middle' }} /> Buscar</button>
      </form>
      {errorMarca && <p role="alert" style={{ color: '#a33460' }}>{errorMarca}</p>}
      {error && <p role="alert" style={{ color: '#a33460' }}>{error}. Verifica que hayas desplegado la función bandejas-admin.</p>}
      {limitado && <p style={{ color: '#9b7740' }}>El listado alcanzó el límite de consulta del servidor. Se requiere paginación adicional para más de 1,000 registros.</p>}
      <div style={{ overflowX: 'auto' }}><table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760, textAlign: 'left' }}>
        <thead style={{ background: '#fff0f5', color: '#96315a' }}><tr>{['Participante', ...(!pagos ? ['Tipo'] : []), 'Folio', 'Asesor', 'Grupo', pagos ? 'Importe' : 'Invitación', pagos ? 'Referencia' : 'Fecha emisión', ...(!pagos ? ['Envío manual por WhatsApp'] : []), 'Acción'].map(h => <th key={h} style={{ padding: 12 }}>{h}</th>)}</tr></thead>
        <tbody>{filas.map(f => <tr key={pagos ? f.pago_id : f.registro_id} style={{ borderBottom: '1px solid #f3e2e9' }}>
          <td style={{ padding: 12 }}><strong>{f.nombre}</strong><div style={{ fontSize: 12, color: '#786770' }}>{f.telefono}</div></td>
          {!pagos && <td style={{ padding: 12 }}>{f.tipo_participante === 'promotora' ? 'Promotor' : f.tipo_participante === 'vendedora' ? 'Vendedor' : '—'}</td>}
          <td style={{ padding: 12 }}>{f.folio}</td><td style={{ padding: 12 }}>{f.asesor || '—'}</td>
          <td style={{ padding: 12 }}>{f.grupo_ruta || '—'}</td>
          <td style={{ padding: 12 }}>{pagos ? `$${Number(f.importe || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}` : <span style={{ color: f.invitacion_estado === 'emitida' || f.invitacion_estado === 'activa' ? '#197448' : '#9b7740', fontWeight: 600 }}>{f.invitacion_estado === 'sin_emitir' ? 'Sin emitir' : f.invitacion_estado}</span>}</td>
          <td style={{ padding: 12 }}>{f.grupo_ruta || '—'}</td>
          <td style={{ padding: 12 }}>{pagos ? f.referencia || '—' : date(f.fecha)}</td>
          {!pagos && <td style={{ padding: 12 }}>
            {f.invitacion_id && ['emitida', 'activa'].includes(f.invitacion_estado ?? '') ? (
              <button
                type="button"
                role="switch"
                aria-label={`Enviada por WhatsApp: ${f.nombre}, ${f.folio}`}
                aria-checked={f.whatsapp_enviada_manual === true}
                disabled={guardando !== null || cargando}
                style={f.whatsapp_enviada_manual ? primary : secondary}
                onClick={() => f.invitacion_id && void marcarWhatsApp(f.invitacion_id, !f.whatsapp_enviada_manual)}
              >
                {guardando === f.invitacion_id ? 'Guardando…' : f.whatsapp_enviada_manual ? 'Enviada' : 'Por enviar'}
              </button>
            ) : '—'}
          </td>}
          <td style={{ padding: 12 }}><button type="button" style={secondary} onClick={() => setSeleccionado(f.registro_id)}>{pagos ? 'Revisar pago' : 'Gestionar QR'}</button></td>
        </tr>)}</tbody>
      </table></div>
      {!cargando && !error && filas.length === 0 && <p style={{ textAlign: 'center', padding: 25, color: '#786770' }}>{pagos ? 'No hay comprobantes pendientes con este filtro.' : soloEmitidas ? 'No se encontraron invitaciones emitidas con este filtro de envío.' : filtroEnvioManual === 'enviadas' ? 'No hay invitaciones marcadas como enviadas.' : filtroEnvioManual === 'por_enviar' ? 'No hay invitaciones por enviar.' : 'No se encontraron participantes.'}</p>}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
        <button type="button" style={secondary} disabled={pagina <= 1 || cargando || guardando !== null} onClick={() => setPagina(p => p - 1)}><ChevronLeft size={15} style={{ verticalAlign: 'middle' }} /> Anterior</button>
        <span>Página {pagina} / {Math.max(1, Math.ceil(total / 20))}</span>
        <button type="button" style={secondary} disabled={pagina * 20 >= total || cargando || guardando !== null} onClick={() => setPagina(p => p + 1)}>Siguiente <ChevronRight size={15} style={{ verticalAlign: 'middle' }} /></button>
      </div>
    </div>
    {seleccionado && <DetalleParticipante key={seleccionado} registroId={seleccionado} onCerrar={() => { setSeleccionado(null); void cargar(); }} onPagoActualizado={() => void cargar()} />}
  </section>;
}
