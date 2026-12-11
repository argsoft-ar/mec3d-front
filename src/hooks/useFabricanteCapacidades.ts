import { useCallback, useEffect, useMemo, useState } from "react";
import { usuarioService } from "../services/usuario.service";
import { catalogoService } from "../services/catalogo.service";
import type { CatalogoItem, PerfilCompleto, RolUsuario } from "../interfaces";
import type { AddToast, SelectOption } from "../types";

/** Una lista editable de capacidades (materiales o tecnologías) del fabricante. */
export interface CapacidadEditable {
  /** Nombres agregados. */
  items: string[];
  /** Opciones del catálogo aún no agregadas. */
  options: SelectOption[];
  /** Valor elegido en el select de "agregar". */
  selected: string;
  setSelected: (value: string) => void;
  saving: boolean;
  add: () => void;
  remove: (nombre: string) => void;
}

interface CapacidadConfig {
  guardar: (nombres: string[]) => Promise<unknown>;
  mensajes: { agregado: string; errorAgregar: string; errorQuitar: string };
}

function useCapacidad(
  inicial: string[],
  catalogo: CatalogoItem[],
  { guardar, mensajes }: CapacidadConfig,
  addToast: AddToast,
): CapacidadEditable {
  const [items, setItems] = useState<string[]>(inicial);
  const [selected, setSelected] = useState("");
  const [saving, setSaving] = useState(false);

  const options = useMemo(
    () =>
      catalogo
        .filter((c) => !items.includes(c.nombre))
        .map((c) => ({ value: c.nombre, label: c.nombre })),
    [catalogo, items],
  );

  const add = () => {
    if (!selected) return;
    const updated = [...items, selected];
    setSaving(true);
    guardar(updated)
      .then(() => {
        setItems(updated);
        setSelected("");
        addToast(mensajes.agregado, "success");
      })
      .catch(() => addToast(mensajes.errorAgregar, "error"))
      .finally(() => setSaving(false));
  };

  const remove = (nombre: string) => {
    const updated = items.filter((i) => i !== nombre);
    setSaving(true);
    guardar(updated)
      .then(() => setItems(updated))
      .catch(() => addToast(mensajes.errorQuitar, "error"))
      .finally(() => setSaving(false));
  };

  return { items, options, selected, setSelected, saving, add, remove };
}

/**
 * Estado y acciones de la sección "Fabricante" del dashboard: alta como fabricante
 * y edición de materiales/tecnologías (mismas llamadas que antes vivían en el componente).
 */
export function useFabricanteCapacidades(
  profile: PerfilCompleto,
  onRolChange: (rol: RolUsuario) => void,
  addToast: AddToast,
) {
  const [catalogoMateriales, setCatalogoMateriales] = useState<CatalogoItem[]>(
    [],
  );
  const [catalogoTecnologias, setCatalogoTecnologias] = useState<
    CatalogoItem[]
  >([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [becoming, setBecoming] = useState(false);

  useEffect(() => {
    catalogoService
      .getMateriales()
      .then(setCatalogoMateriales)
      .catch(() => {});
    catalogoService
      .getTecnologias()
      .then(setCatalogoTecnologias)
      .catch(() => {});
  }, []);

  const materiales = useCapacidad(
    (profile.materiales ?? []).map((m) => m.material),
    catalogoMateriales,
    {
      guardar: usuarioService.setMateriales,
      mensajes: {
        agregado: "Material agregado",
        errorAgregar: "Error al guardar material",
        errorQuitar: "Error al eliminar material",
      },
    },
    addToast,
  );

  const tecnologias = useCapacidad(
    (profile.tecnologias ?? []).map((t) => t.tecnologia),
    catalogoTecnologias,
    {
      guardar: usuarioService.setTecnologias,
      mensajes: {
        agregado: "Tecnología agregada",
        errorAgregar: "Error al guardar tecnología",
        errorQuitar: "Error al eliminar tecnología",
      },
    },
    addToast,
  );

  const becomeFabricante = useCallback(() => {
    setBecoming(true);
    usuarioService
      .changeRol("fabricante")
      .then(() => {
        addToast("¡Ahora sos fabricante!", "success");
        setConfirmOpen(false);
        onRolChange("fabricante");
      })
      .catch(() => addToast("Error al registrarse como fabricante", "error"))
      .finally(() => setBecoming(false));
  }, [addToast, onRolChange]);

  return {
    isFabricante: profile.rolPrincipal === "fabricante",
    materiales,
    tecnologias,
    confirmOpen,
    openConfirm: () => setConfirmOpen(true),
    closeConfirm: () => setConfirmOpen(false),
    becoming,
    becomeFabricante,
  };
}
