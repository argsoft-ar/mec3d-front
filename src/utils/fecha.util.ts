import type { FechaISODia, RangoFechasFiltro } from "../interfaces";

const FECHA_DIA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/** true si es una fecha de calendario `YYYY-MM-DD` válida (lo que entrega un input date). */
export function esFechaDia(value: string): value is FechaISODia {
  if (!FECHA_DIA_REGEX.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

/** Error del rango (desde > hasta) o undefined si es válido / incompleto. */
export function validarRangoFechas(
  desde: string,
  hasta: string,
): string | undefined {
  if (desde && !esFechaDia(desde)) return "Fecha \"desde\" inválida";
  if (hasta && !esFechaDia(hasta)) return "Fecha \"hasta\" inválida";
  if (desde && hasta && desde > hasta) {
    return "\"Hasta\" no puede ser anterior a \"desde\"";
  }
  return undefined;
}

/**
 * Rango listo para el backend (`YYYY-MM-DD`, ambos inclusivos). Si el rango es inválido
 * devuelve `{}` para no disparar un 400: la UI muestra el error en el campo.
 */
export function rangoFechasQuery(
  desde: string,
  hasta: string,
): RangoFechasFiltro {
  if (validarRangoFechas(desde, hasta)) return {};
  return {
    desde: desde || undefined,
    hasta: hasta || undefined,
  };
}
