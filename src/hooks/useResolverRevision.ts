import { useCallback, useState } from "react";
import type React from "react";
import { adminService } from "../services/admin.service";
import { HttpError, getErrorToast } from "../services/http.client";
import { registrarSiAdminDenegado } from "../utils/admin-access.util";
import { mensajeErrorAdmin } from "../utils/estado.util";
import { MAX_NOTA_REVISION } from "../interfaces";
import type { TipoRevision } from "../interfaces";
import type { AddToast } from "../types";

/** Igual que el backend: nota obligatoria (trim) de 1 a 1000 caracteres. */
export function validarNotaRevision(nota: string): string | undefined {
  const limpia = nota.trim();
  if (!limpia) return "La nota es obligatoria";
  if (limpia.length > MAX_NOTA_REVISION) {
    return `La nota no puede superar los ${MAX_NOTA_REVISION} caracteres`;
  }
  return undefined;
}

interface RevisionObjetivo {
  tipo: TipoRevision;
  id: string;
}

/** POST /admin/revisiones/{pagos|ordenes}/:id/resolver ("Marcar revisado"). */
export function useResolverRevision(
  addToast: AddToast,
  onDone: (tipo: TipoRevision) => void,
) {
  const [objetivo, setObjetivo] = useState<RevisionObjetivo | null>(null);
  const [nota, setNota] = useState("");
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);

  const abrir = useCallback((tipo: TipoRevision, id: string) => {
    setObjetivo({ tipo, id });
    setNota("");
    setTouched(false);
  }, []);

  const cerrar = useCallback(() => setObjetivo(null), []);

  const handleNotaChange = useCallback(
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      setNota(e.target.value.slice(0, MAX_NOTA_REVISION));
      setTouched(true);
    },
    [],
  );

  const notaError = validarNotaRevision(nota);

  const enviar = useCallback(async () => {
    if (!objetivo) return;
    if (validarNotaRevision(nota)) {
      setTouched(true);
      return;
    }
    setLoading(true);
    try {
      const { idempotente } =
        objetivo.tipo === "pago"
          ? await adminService.resolverRevisionPago(objetivo.id, nota.trim())
          : await adminService.resolverRevisionOrden(objetivo.id, nota.trim());
      addToast(
        idempotente
          ? "La revisión ya estaba resuelta con esa nota."
          : "Revisión marcada como revisada",
        idempotente ? "info" : "success",
      );
      setObjetivo(null);
      onDone(objetivo.tipo);
    } catch (error) {
      registrarSiAdminDenegado(error);
      const fallback = getErrorToast(error, "No se pudo resolver la revisión");
      const code = error instanceof HttpError ? error.code : null;
      addToast(mensajeErrorAdmin(code) ?? fallback.message, fallback.type, 6000);
      // 404/409 (NO_EN_REVISION, REVISION_YA_RESUELTA): el estado cambió; se refresca.
      if (
        error instanceof HttpError &&
        (error.status === 409 || error.status === 404)
      ) {
        setObjetivo(null);
        onDone(objetivo.tipo);
      }
    } finally {
      setLoading(false);
    }
  }, [objetivo, nota, addToast, onDone]);

  return {
    objetivo,
    abierto: objetivo !== null,
    nota,
    notaError: touched ? notaError : undefined,
    invalido: notaError !== undefined,
    loading,
    maxLength: MAX_NOTA_REVISION,
    handleNotaChange,
    abrir,
    cerrar,
    enviar,
  };
}
