import { useEffect, useState } from "react";
import { inscripcionesCerradas } from "../lib/cierreInscripciones";

export function useCierreInscripciones(evento: string) {
  const [cerradas, setCerradas] = useState(() => inscripcionesCerradas(evento));
  useEffect(() => {
    const actualizar = () => setCerradas(inscripcionesCerradas(evento));
    const intervalo = window.setInterval(actualizar, 1000);
    window.addEventListener("focus", actualizar);
    document.addEventListener("visibilitychange", actualizar);
    return () => {
      window.clearInterval(intervalo);
      window.removeEventListener("focus", actualizar);
      document.removeEventListener("visibilitychange", actualizar);
    };
  }, [evento]);
  return cerradas;
}
