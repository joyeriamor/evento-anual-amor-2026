// Hora de Minatitlán: UTC-06:00. Chiapas conserva su configuración independiente.
export const CIERRE_RADEV_S = Date.parse("2026-11-30T23:59:00-06:00");
export const MENSAJE_CIERRE = "Las inscripciones para RADEV’S están cerradas desde el 30 de noviembre de 2026 a las 11:59 p. m.";
export function inscripcionesCerradas(evento: string, ahora = Date.now()): boolean {
  return evento === "minatitlan" && ahora >= CIERRE_RADEV_S;
}
