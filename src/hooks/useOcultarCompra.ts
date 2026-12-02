import { useCallback, useState } from "react";
import { compraService } from "../services/compra.service";
import { getErrorToast, hasErrorCode } from "../services/http.client";
import { CODIGO_COMPRA_NO_OCULTABLE } from "../interfaces";
import type { MisComprasItem } from "../interfaces";
import type { AddToast } from "../types";

/**
 * Confirma y oculta ("elimina") una compra reembolsada/cancelada de "Mis compras".
 * El 409 COMPRA_NO_OCULTABLE y demás errores se avisan con el mensaje del backend.
 */
export function useOcultarCompra(
  addToast: AddToast,
  onOculta: (compraId: string) => void,
  onNoOcultable?: () => void,
) {
  const [compra, setCompra] = useState<MisComprasItem | null>(null);
  const [ocultandoId, setOcultandoId] = useState<string | null>(null);

  const abrir = useCallback((item: MisComprasItem) => setCompra(item), []);

  const cerrar = useCallback(() => {
    if (ocultandoId === null) setCompra(null);
  }, [ocultandoId]);

  const confirmar = useCallback(async () => {
    if (!compra || ocultandoId !== null) return;
    setOcultandoId(compra.id);
    try {
      await compraService.ocultar(compra.id);
      onOculta(compra.id);
      addToast("Compra eliminada de tu listado", "success");
    } catch (error) {
      const { message, type } = getErrorToast(
        error,
        "No se pudo eliminar la compra",
      );
      addToast(message, type);
      // El estado cambió en el servidor (p. ej. se abrió una fabricación): se refresca.
      if (hasErrorCode(error, CODIGO_COMPRA_NO_OCULTABLE)) onNoOcultable?.();
    } finally {
      setOcultandoId(null);
      setCompra(null);
    }
  }, [compra, ocultandoId, addToast, onOculta, onNoOcultable]);

  return {
    abierto: compra !== null,
    titulo: compra?.diseno.titulo ?? null,
    ocultandoId,
    abrir,
    cerrar,
    confirmar,
  };
}
