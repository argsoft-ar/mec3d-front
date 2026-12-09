import { useCallback, useMemo, useState } from "react";
import type React from "react";
import { adminService } from "../services/admin.service";
import { HttpError, getErrorToast } from "../services/http.client";
import { validarReferenciaPayout } from "./useMarcarPayoutPagado";
import { registrarSiAdminDenegado } from "../utils/admin-access.util";
import { mensajeErrorAdmin } from "../utils/estado.util";
import { formatCentavos } from "../utils/format.util";
import { MAX_MOVIMIENTOS_LOTE, MAX_REFERENCIA_PAYOUT } from "../interfaces";
import type { PayoutsPorVendedor } from "../interfaces";
import type { AddToast } from "../types";

/**
 * Un lote = UNA transferencia real con UNA referencia, por eso no se parte automáticamente
 * en varios POST: más de 100 movimientos se bloquea y el admin registra cada transferencia.
 */
export function validarSeleccionLote(cantidad: number): string | undefined {
  if (cantidad === 0) return "Seleccioná al menos un movimiento pagable";
  if (cantidad > MAX_MOVIMIENTOS_LOTE) {
    return `Un lote admite hasta ${MAX_MOVIMIENTOS_LOTE} movimientos y seleccionaste ${cantidad}. Cada referencia corresponde a una sola transferencia: dejá ${MAX_MOVIMIENTOS_LOTE} o menos y registrá el resto en otra transferencia.`;
  }
  return undefined;
}

interface LoteEnCurso {
  vendedor: PayoutsPorVendedor;
  movimientoIds: string[];
}

export function usePagarLote(addToast: AddToast, onDone: () => void) {
  const [lote, setLote] = useState<LoteEnCurso | null>(null);
  const [referencia, setReferencia] = useState("");
  const [touched, setTouched] = useState(false);
  const [referenciaServerError, setReferenciaServerError] = useState<
    string | undefined
  >(undefined);
  const [loading, setLoading] = useState(false);

  const abrir = useCallback(
    (vendedor: PayoutsPorVendedor, movimientoIds: string[]) => {
      // Solo movimientos pagables del vendedor (la tabla ya lo garantiza; se re-filtra por las dudas).
      const pagables = new Set(vendedor.movimientosPagables);
      setLote({
        vendedor,
        movimientoIds: movimientoIds.filter((id) => pagables.has(id)),
      });
      setReferencia("");
      setTouched(false);
      setReferenciaServerError(undefined);
    },
    [],
  );

  const cerrar = useCallback(() => setLote(null), []);

  const handleReferenciaChange = useCallback(
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      setReferencia(e.target.value.slice(0, MAX_REFERENCIA_PAYOUT));
      setTouched(true);
      setReferenciaServerError(undefined);
    },
    [],
  );

  const totalCentavos = useMemo(() => {
    if (!lote) return 0;
    const ids = new Set(lote.movimientoIds);
    return lote.vendedor.movimientos
      .filter((m) => ids.has(m.id))
      .reduce((sum, m) => sum + m.montoCentavos, 0);
  }, [lote]);

  const cantidad = lote?.movimientoIds.length ?? 0;
  const seleccionError = lote ? validarSeleccionLote(cantidad) : undefined;
  const referenciaError = validarReferenciaPayout(referencia);

  const enviar = useCallback(async () => {
    if (!lote) return;
    if (validarSeleccionLote(lote.movimientoIds.length)) return;
    if (validarReferenciaPayout(referencia)) {
      setTouched(true);
      return;
    }
    setLoading(true);
    try {
      const res = await adminService.pagarLote({
        movimientoIds: lote.movimientoIds,
        referencia: referencia.trim(),
      });
      const { data } = res;
      if (res.idempotente) {
        addToast(
          `Esa transferencia ya estaba registrada (${data.cantidad} movimientos, ${formatCentavos(data.montoTotalCentavos)}). No se registró nada nuevo.`,
          "info",
          8000,
        );
      } else {
        addToast(
          `Lote registrado: ${data.cantidad} movimientos por ${formatCentavos(data.montoTotalCentavos)}.`,
          "success",
          6000,
        );
      }
      setLote(null);
      onDone();
    } catch (error) {
      registrarSiAdminDenegado(error);
      const code = error instanceof HttpError ? error.code : null;
      const mensaje = mensajeErrorAdmin(code);
      if (code === "REFERENCIA_EN_USO") {
        // Se mantiene el diálogo abierto para corregir la referencia.
        setReferenciaServerError(mensaje);
        addToast(mensaje ?? "La referencia ya está en uso", "warning", 8000);
        return;
      }
      const fallback = getErrorToast(error, "No se pudo registrar el lote");
      addToast(mensaje ?? fallback.message, fallback.type, 8000);
      // 404/409: algún movimiento cambió de estado (pagado, retención, cuenta): se refresca.
      if (
        error instanceof HttpError &&
        (error.status === 409 || error.status === 404)
      ) {
        setLote(null);
        onDone();
      }
    } finally {
      setLoading(false);
    }
  }, [lote, referencia, addToast, onDone]);

  return {
    vendedor: lote?.vendedor ?? null,
    abierto: lote !== null,
    cantidad,
    totalCentavos,
    referencia,
    referenciaError:
      referenciaServerError ?? (touched ? referenciaError : undefined),
    seleccionError,
    invalido:
      referenciaError !== undefined ||
      seleccionError !== undefined ||
      referenciaServerError !== undefined,
    loading,
    maxLength: MAX_REFERENCIA_PAYOUT,
    handleReferenciaChange,
    abrir,
    cerrar,
    enviar,
  };
}
